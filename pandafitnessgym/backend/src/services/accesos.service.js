import { accesosRepository } from '../repositories/accesos.repository.js';
import { AppError } from '../utils/AppError.js';

export function parseIdentificadorAcceso({ identificador, dni, usuario_id } = {}) {
    if (usuario_id) {
        return { usuarioId: Number(usuario_id) };
    }

    const raw = String(identificador || dni || '').trim();
    if (!raw) return {};

    // Soporta formato QR del Portal del Socio: PANDA-SOCIO-60447035
    const qrMatch = raw.match(/^PANDA-SOCIO-(\d{8})$/i);
    if (qrMatch) {
        return { dni: qrMatch[1] };
    }

    // Soporta código interno de socio: PF-0001
    const codeMatch = raw.match(/^PF-\d+$/i);
    if (codeMatch) {
        return { codigoSocio: raw.toUpperCase() };
    }

    // DNI directo
    return { dni: raw };
}

function parseDateOnlyLocal(value) {
    if (!value) return null;
    if (value instanceof Date) {
        const d = new Date(value.getTime());
        d.setHours(0, 0, 0, 0);
        return d;
    }
    const str = String(value).trim();
    const match = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
        return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
    const d = new Date(str);
    if (Number.isNaN(d.getTime())) return null;
    d.setHours(0, 0, 0, 0);
    return d;
}

function evaluarMembresia(row, now = new Date()) {
    const hoy = new Date(now);
    hoy.setHours(0, 0, 0, 0);

    const tieneMembresia = Boolean(row.membresia_id);
    const fechaFin = parseDateOnlyLocal(row.fecha_fin);

    const diasRestantes = fechaFin
        ? Math.round((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
        : -1;

    const vencidoPorFecha = !fechaFin || diasRestantes < 0;
    const cuentaActiva = Boolean(row.activo);
    const membresiaActiva =
        cuentaActiva && tieneMembresia && row.estado_membresia === 'activo' && !vencidoPorFecha;

    let motivo = null;
    if (!cuentaActiva) {
        motivo = 'La cuenta del socio se encuentra inactiva.';
    } else if (!tieneMembresia) {
        motivo = 'El socio no tiene una membresía asignada.';
    } else if (row.estado_membresia !== 'activo' || vencidoPorFecha) {
        motivo = 'Membresía vencida. Derivar a renovación en mostrador.';
    }

    const vencimientoTexto = fechaFin
        ? fechaFin.toLocaleDateString('es-PE', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
          })
        : 'Sin membresía';

    return {
        membresiaActiva,
        motivo,
        diasRestantes: membresiaActiva ? diasRestantes : 0,
        alertaPorVencer: membresiaActiva && diasRestantes <= 3,
        socio: {
            id: row.id,
            codigoSocio: row.codigo_socio || `PF-${String(row.id).padStart(4, '0')}`,
            dni: row.dni,
            nombre: `${row.nombre} ${row.apellido}`.trim(),
            nombres: row.nombre,
            apellidos: row.apellido,
            email: row.email,
            telefono: row.telefono || 'Sin registrar',
            plan: row.plan_nombre || 'Sin plan',
            precioPlan: Number(row.plan_precio || 0),
            estado: membresiaActiva ? 'Activo' : 'Vencido',
            vencimiento: vencimientoTexto,
            fecha_fin: row.fecha_fin,
            foto: null
        }
    };
}

export function createAccesosService(repo) {
    return {
        async getPanelResumen() {
            const [resumen, enSalaRows, movimientosRows] = await Promise.all([
                repo.getResumenMetrics(),
                repo.findEnSalaHoy(),
                repo.findMovimientosHoy(20)
            ]);

            const enSala = enSalaRows.map((row) => ({
                asistenciaId: row.id,
                usuarioId: row.usuario_id,
                nombre: `${row.nombre} ${row.apellido}`.trim(),
                dni: row.dni,
                codigoSocio: row.codigo_socio || `PF-${String(row.usuario_id).padStart(4, '0')}`,
                plan: row.plan_nombre,
                horaEntrada: row.hora_entrada
            }));

            const movimientosHoy = movimientosRows.map((row) => ({
                id: row.id,
                usuarioId: row.usuario_id,
                nombre: `${row.nombre} ${row.apellido}`.trim(),
                dni: row.dni,
                codigoSocio: row.codigo_socio || `PF-${String(row.usuario_id).padStart(4, '0')}`,
                plan: row.plan_nombre,
                horaEntrada: row.hora_entrada,
                horaSalida: row.hora_salida,
                enSala: !row.hora_salida,
                tipo: row.hora_salida ? 'salida' : 'entrada'
            }));

            return {
                resumen: {
                    ...resumen,
                    rechazosVencidos: resumen.sociosVencidos
                },
                enSala,
                movimientosHoy,
                ultimosEscaneos: movimientosHoy
            };
        },

        async registrarIngreso(payload, now = new Date()) {
            const lookup = parseIdentificadorAcceso(payload);
            const row = await repo.findSocioAccessProfile(lookup);

            if (!row) {
                throw new AppError(
                    'No se encontró ningún socio registrado con los datos proporcionados.',
                    404,
                    'MEMBER_NOT_FOUND'
                );
            }

            const evaluacion = evaluarMembresia(row, now);

            if (!evaluacion.membresiaActiva) {
                return {
                    permitido: false,
                    estadoAcceso: 'denegado',
                    motivo: evaluacion.motivo,
                    socio: evaluacion.socio,
                    diasRestantes: 0,
                    alertaPorVencer: false,
                    mensaje: evaluacion.motivo
                };
            }

            const asistenciaActiva = await repo.findActiveCheckInToday(row.id);
            if (asistenciaActiva) {
                return {
                    permitido: false,
                    estadoAcceso: 'ya_en_sala',
                    motivo: 'El socio ya registró su ingreso hoy y se encuentra en sala.',
                    asistenciaActiva: {
                        id: asistenciaActiva.id,
                        horaEntrada: asistenciaActiva.hora_entrada
                    },
                    socio: evaluacion.socio,
                    diasRestantes: evaluacion.diasRestantes,
                    alertaPorVencer: evaluacion.alertaPorVencer,
                    mensaje: 'El socio ya se encuentra dentro del gimnasio.'
                };
            }

            const asistencia = await repo.createCheckIn(row.id);

            return {
                permitido: true,
                estadoAcceso: 'permitido',
                id: asistencia.id,
                usuario_id: row.id,
                asistencia: {
                    id: asistencia.id,
                    horaEntrada: asistencia.hora_entrada
                },
                socio: evaluacion.socio,
                diasRestantes: evaluacion.diasRestantes,
                alertaPorVencer: evaluacion.alertaPorVencer,
                mensaje: 'Acceso permitido y asistencia registrada correctamente.'
            };
        },

        async registrarSalida(asistenciaId) {
            const closed = await repo.closeCheckInById(asistenciaId);
            if (!closed) {
                throw new AppError(
                    'No se encontró un ingreso abierto con ese identificador o la salida ya fue registrada.',
                    404,
                    'CHECKIN_NOT_FOUND'
                );
            }

            return {
                id: closed.id,
                usuario_id: closed.usuario_id,
                horaSalida: closed.hora_salida,
                nombre: closed.nombre ? `${closed.nombre} ${closed.apellido || ''}`.trim() : undefined,
                mensaje: 'Salida registrada correctamente.'
            };
        }
    };
}

export const accesosService = createAccesosService(accesosRepository);
