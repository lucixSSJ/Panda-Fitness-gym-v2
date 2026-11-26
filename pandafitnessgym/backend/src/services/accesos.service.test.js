import test from 'node:test';
import assert from 'node:assert/strict';
import { createAccesosService, parseIdentificadorAcceso } from './accesos.service.js';
import { AppError } from '../utils/AppError.js';

const NOW = new Date('2026-11-26T10:30:00');

function buildMockRepo(overrides = {}) {
    return {
        async findSocioAccessProfile() {
            return null;
        },
        async findActiveCheckInToday() {
            return null;
        },
        async createCheckIn(usuarioId) {
            return { id: 99, usuario_id: usuarioId, hora_entrada: NOW.toISOString(), hora_salida: null };
        },
        async closeCheckInById() {
            return null;
        },
        async getResumenMetrics() {
            return { ingresosHoy: 0, aforoActual: 0, maxCapacidad: 50, sociosVencidos: 0, ventaMostradorTurno: 0 };
        },
        async findEnSalaHoy() {
            return [];
        },
        async findMovimientosHoy() {
            return [];
        },
        ...overrides
    };
}

test('parseIdentificadorAcceso interpreta QR PANDA-SOCIO, código PF y DNI', () => {
    assert.deepEqual(parseIdentificadorAcceso({ identificador: 'PANDA-SOCIO-60447035' }), {
        dni: '60447035'
    });
    assert.deepEqual(parseIdentificadorAcceso({ identificador: 'pf-0012' }), {
        codigoSocio: 'PF-0012'
    });
    assert.deepEqual(parseIdentificadorAcceso({ identificador: '70123456' }), {
        dni: '70123456'
    });
});

test('registrarIngreso permite acceso a socio activo y marca alertaPorVencer si faltan <= 3 días', async () => {
    let createdForUser = null;
    const service = createAccesosService(
        buildMockRepo({
            async findSocioAccessProfile(lookup) {
                assert.equal(lookup.dni, '60447035');
                return {
                    id: 14,
                    nombre: 'Franz',
                    apellido: 'Bances',
                    dni: '60447035',
                    email: 'franz@test.com',
                    telefono: '987654321',
                    activo: 1,
                    codigo_socio: 'PF-0014',
                    membresia_id: 3,
                    fecha_inicio: '2026-10-28',
                    fecha_fin: '2026-11-28',
                    estado_membresia: 'activo',
                    plan_id: 1,
                    plan_nombre: 'Plan Pro Panda',
                    plan_precio: 149
                };
            },
            async createCheckIn(usuarioId) {
                createdForUser = usuarioId;
                return { id: 55, usuario_id: usuarioId, hora_entrada: NOW.toISOString(), hora_salida: null };
            }
        })
    );

    const res = await service.registrarIngreso({ identificador: 'PANDA-SOCIO-60447035' }, NOW);

    assert.equal(res.permitido, true);
    assert.equal(res.estadoAcceso, 'permitido');
    assert.equal(res.alertaPorVencer, true);
    assert.equal(res.diasRestantes, 2);
    assert.equal(createdForUser, 14);
    assert.equal(res.asistencia.id, 55);
});

test('registrarIngreso deniega acceso a membresía vencida sin crear asistencia', async () => {
    let checkInCalled = false;
    const service = createAccesosService(
        buildMockRepo({
            async findSocioAccessProfile() {
                return {
                    id: 21,
                    nombre: 'Laura',
                    apellido: 'Medina',
                    dni: '71112222',
                    activo: 1,
                    membresia_id: 8,
                    fecha_fin: '2026-11-20',
                    estado_membresia: 'activo',
                    plan_nombre: 'Membresía Activa',
                    plan_precio: 99
                };
            },
            async createCheckIn() {
                checkInCalled = true;
                return { id: 1 };
            }
        })
    );

    const res = await service.registrarIngreso({ dni: '71112222' }, NOW);

    assert.equal(res.permitido, false);
    assert.equal(res.estadoAcceso, 'denegado');
    assert.equal(res.socio.estado, 'Vencido');
    assert.equal(checkInCalled, false);
});

test('registrarIngreso detecta ya_en_sala y evita duplicar asistencia', async () => {
    let checkInCalled = false;
    const service = createAccesosService(
        buildMockRepo({
            async findSocioAccessProfile() {
                return {
                    id: 14,
                    nombre: 'Franz',
                    apellido: 'Bances',
                    dni: '60447035',
                    activo: 1,
                    membresia_id: 3,
                    fecha_fin: '2026-12-15',
                    estado_membresia: 'activo',
                    plan_nombre: 'Plan Pro Panda',
                    plan_precio: 149
                };
            },
            async findActiveCheckInToday() {
                return { id: 77, usuario_id: 14, hora_entrada: '2026-11-26T09:00:00.000Z', hora_salida: null };
            },
            async createCheckIn() {
                checkInCalled = true;
                return { id: 78 };
            }
        })
    );

    const res = await service.registrarIngreso({ usuario_id: 14 }, NOW);

    assert.equal(res.permitido, false);
    assert.equal(res.estadoAcceso, 'ya_en_sala');
    assert.equal(res.asistenciaActiva.id, 77);
    assert.equal(checkInCalled, false);
});

test('registrarIngreso lanza AppError 404 si el socio no existe', async () => {
    const service = createAccesosService(buildMockRepo());

    await assert.rejects(
        () => service.registrarIngreso({ dni: '99999999' }, NOW),
        (err) => err instanceof AppError && err.statusCode === 404 && err.errorCode === 'MEMBER_NOT_FOUND'
    );
});

test('registrarSalida cierra asistencia abierta y lanza 404 si no existe', async () => {
    const service = createAccesosService(
        buildMockRepo({
            async closeCheckInById(id) {
                if (id === 77) {
                    return { id: 77, usuario_id: 14, hora_salida: NOW.toISOString(), nombre: 'Franz', apellido: 'Bances' };
                }
                return null;
            }
        })
    );

    const ok = await service.registrarSalida(77);
    assert.equal(ok.id, 77);
    assert.equal(ok.nombre, 'Franz Bances');

    await assert.rejects(
        () => service.registrarSalida(999),
        (err) => err instanceof AppError && err.statusCode === 404 && err.errorCode === 'CHECKIN_NOT_FOUND'
    );
});

test('registrarIngreso permite múltiples ingresos el mismo día tras marcar salida previa', async () => {
    let activeOpen = null;
    let nextId = 100;

    const service = createAccesosService(
        buildMockRepo({
            async findSocioAccessProfile() {
                return {
                    id: 14,
                    nombre: 'Franz',
                    apellido: 'Bances',
                    dni: '60447035',
                    activo: 1,
                    membresia_id: 3,
                    fecha_fin: '2026-12-20',
                    estado_membresia: 'activo',
                    plan_nombre: 'Plan Pro Panda',
                    plan_precio: 149
                };
            },
            async findActiveCheckInToday() {
                return activeOpen;
            },
            async createCheckIn(usuarioId) {
                nextId += 1;
                activeOpen = { id: nextId, usuario_id: usuarioId, hora_entrada: NOW.toISOString(), hora_salida: null };
                return activeOpen;
            },
            async closeCheckInById(id) {
                if (activeOpen && activeOpen.id === id) {
                    const closed = { ...activeOpen, hora_salida: NOW.toISOString(), nombre: 'Franz', apellido: 'Bances' };
                    activeOpen = null;
                    return closed;
                }
                return null;
            }
        })
    );

    const primero = await service.registrarIngreso({ usuario_id: 14 }, NOW);
    assert.equal(primero.permitido, true);
    assert.equal(primero.asistencia.id, 101);

    await service.registrarSalida(101);

    const segundo = await service.registrarIngreso({ usuario_id: 14 }, NOW);
    assert.equal(segundo.permitido, true);
    assert.equal(segundo.asistencia.id, 102);

    await service.registrarSalida(102);

    const tercero = await service.registrarIngreso({ usuario_id: 14 }, NOW);
    assert.equal(tercero.permitido, true);
    assert.equal(tercero.asistencia.id, 103);
});
