import test from 'node:test';
import assert from 'node:assert/strict';
import { createClasesService, claseAplicaEnFecha } from './clases.service.js';
import { AppError } from '../utils/AppError.js';

const NOW = new Date('2026-11-26T10:30:00'); // Jueves 26 Nov 2026

function buildMockRepo(overrides = {}) {
    return {
        async findAllAdmin() { return []; },
        async findEntrenadoresActivos() { return []; },
        async findEntrenadorById() { return null; },
        async findClaseById() { return null; },
        async createClase(data) { return { id: 10, ...data }; },
        async updateClase(id, data) { return { id, ...data }; },
        async setClaseActivo() { return null; },
        async findAgendaPorFecha() { return []; },
        async findInscritosDeClase() { return []; },
        async findSocioMembershipStatus() { return null; },
        async inscribirSocioTransaccional() { return { status: 'OK', id: 50 }; },
        async cancelarReservaRecepcion() { return true; },
        async actualizarAsistenciasClase() { return 1; },
        ...overrides
    };
}

test('claseAplicaEnFecha evalúa rangos y listas de días en español correctamente', () => {
    // 2026-11-26 es Jueves, 2026-11-28 es Sábado, 2026-11-29 es Domingo
    assert.equal(claseAplicaEnFecha('Lunes a Viernes', '2026-11-26'), true);
    assert.equal(claseAplicaEnFecha('Lunes a Viernes', '2026-11-28'), false);
    assert.equal(claseAplicaEnFecha('Martes y Jueves', '2026-11-26'), true);
    assert.equal(claseAplicaEnFecha('Lunes, Miércoles y Viernes', '2026-11-26'), false);
    assert.equal(claseAplicaEnFecha('Sábados', '2026-11-28'), true);
    assert.equal(claseAplicaEnFecha('Todos los días', '2026-11-29'), true);
});

test('createClaseAdmin vincula entrenador_id activo y rechaza entrenador inactivo o ausente', async () => {
    let savedPayload = null;
    const service = createClasesService(
        buildMockRepo({
            async findEntrenadorById(id) {
                if (id === 5) return { id: 5, nombre: 'Luis', apellido: 'Paredes', activo: 1 };
                if (id === 6) return { id: 6, nombre: 'Pedro', apellido: 'Inactivo', activo: 0 };
                return null;
            },
            async createClase(data) {
                savedPayload = data;
                return { id: 12, ...data, entrenador_nombre: 'Luis', entrenador_apellido: 'Paredes' };
            }
        })
    );

    const base = {
        nombre: 'CrossFit WOD',
        dia_semana: 'Lunes a Viernes',
        hora_inicio: '18:00:00',
        hora_fin: '19:00:00',
        sala: 'Box Funcional',
        cupo_maximo: 16,
        nivel: 'Avanzado',
        categoria: 'fuerza'
    };

    await assert.rejects(
        () => service.createClaseAdmin({ ...base, entrenador_id: null }),
        (err) => err instanceof AppError && err.statusCode === 400 && err.errorCode === 'TRAINER_REQUIRED'
    );

    await assert.rejects(
        () => service.createClaseAdmin({ ...base, entrenador_id: 6 }),
        (err) => err instanceof AppError && err.statusCode === 400 && err.errorCode === 'TRAINER_INACTIVE'
    );

    const res = await service.createClaseAdmin({ ...base, entrenador_id: 5 });

    assert.equal(savedPayload.entrenador_id, 5);
    assert.equal(savedPayload.instructor, 'Luis Paredes');
    assert.equal(res.clase.entrenadorId, 5);
});

test('inscribirSocioRecepcion bloquea socios con membresía vencida e inscribe socios activos', async () => {
    const service = createClasesService(
        buildMockRepo({
            async findSocioMembershipStatus(id) {
                if (id === 1) {
                    return { id: 1, nombre: 'Ana', apellido: 'Ríos', activo: 1, membresia_id: 2, fecha_fin: '2026-11-20', estado_membresia: 'activo' };
                }
                return { id: 2, nombre: 'Franz', apellido: 'Bances', activo: 1, membresia_id: 3, fecha_fin: '2026-12-20', estado_membresia: 'activo' };
            }
        })
    );

    await assert.rejects(
        () => service.inscribirSocioRecepcion({ claseId: 1, socioId: 1, fechaClase: '2026-11-26' }, NOW),
        (err) => err instanceof AppError && err.statusCode === 400 && err.errorCode === 'MEMBERSHIP_REQUIRED'
    );

    const ok = await service.inscribirSocioRecepcion({ claseId: 1, socioId: 2, fechaClase: '2026-11-26' }, NOW);
    assert.equal(ok.reservaId, 50);
});

test('guardarAsistenciaEntrenador solo permite al entrenador asignado tomar lista', async () => {
    let savedAsistencias = null;
    const service = createClasesService(
        buildMockRepo({
            async findClaseById() {
                return {
                    id: 7,
                    nombre: 'Spinning Pro',
                    instructor: 'Coach Luis Paredes',
                    entrenador_id: 5,
                    dia_semana: 'Lunes a Sábado',
                    hora_inicio: '07:00:00',
                    hora_fin: '07:50:00',
                    sala: 'Sala Cycling',
                    cupo_maximo: 18,
                    nivel: 'Intermedio',
                    categoria: 'cardio',
                    activo: 1
                };
            },
            async actualizarAsistenciasClase(payload) {
                savedAsistencias = payload;
                return payload.asistencias.length;
            },
            async findInscritosDeClase() {
                return [
                    { reserva_id: 101, socio_id: 2, nombre: 'Franz', apellido: 'Bances', dni: '60447035', estado: 'asistio', plan_nombre: 'Plan Pro' },
                    { reserva_id: 102, socio_id: 3, nombre: 'Carlos', apellido: 'Mendoza', dni: '71112222', estado: 'confirmada', plan_nombre: 'Plan Pro' }
                ];
            }
        })
    );

    // Otro entrenador (id 9) no puede tomar asistencia de la clase del entrenador 5
    await assert.rejects(
        () =>
            service.guardarAsistenciaEntrenador(
                { claseId: 7, entrenadorId: 9, fechaClase: '2026-11-26', asistencias: [{ reserva_id: 101, asistio: true }] },
                NOW
            ),
        (err) => err instanceof AppError && err.statusCode === 403 && err.errorCode === 'CLASS_FORBIDDEN_TRAINER'
    );

    // Entrenador asignado (id 5) guarda asistencia correctamente
    const res = await service.guardarAsistenciaEntrenador(
        { claseId: 7, entrenadorId: 5, fechaClase: '2026-11-26', asistencias: [{ reserva_id: 101, asistio: true }, { reserva_id: 102, asistio: false }] },
        NOW
    );

    assert.equal(savedAsistencias.asistencias.length, 2);
    assert.equal(res.resumen.presentes, 1);
    assert.equal(res.resumen.ausentes, 1);
});
