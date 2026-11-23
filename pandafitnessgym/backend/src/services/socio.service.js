import { socioRepository } from '../repositories/socio.repository.js';
import { AppError } from '../utils/AppError.js';

function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatTime(timeStr) {
    if (!timeStr) return '';
    return String(timeStr).slice(0, 5);
}

function parseExercises(ejerciciosJson) {
    try {
        const parsed = JSON.parse(ejerciciosJson || '[]');
        if (!Array.isArray(parsed)) return [];
        return parsed.map((item, idx) => {
            if (typeof item === 'string') {
                return {
                    id: `ej-${idx + 1}`,
                    nombre: item,
                    series: 4,
                    repeticiones: '10-12',
                    descanso: '60s'
                };
            }
            return {
                id: item.id || `ej-${idx + 1}`,
                nombre: item.nombre || item.name || `Ejercicio ${idx + 1}`,
                series: Number(item.series || 4),
                repeticiones: item.repeticiones || item.reps || '10-12',
                descanso: item.descanso || '60s',
                grupo_muscular: item.grupo_muscular || ''
            };
        });
    } catch {
        return [];
    }
}

function buildMembershipSummary(profile) {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fechaFin = profile.fecha_fin ? new Date(profile.fecha_fin) : null;
    if (fechaFin) fechaFin.setHours(0, 0, 0, 0);

    const diasRestantes = fechaFin
        ? Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

    const activa =
        Boolean(profile.activo) &&
        profile.membresia_estado === 'activo' &&
        (fechaFin === null || diasRestantes >= 0);

    return {
        id: profile.membresia_id || null,
        planNombre: profile.plan_nombre || 'Sin plan activo',
        planDescripcion: profile.plan_descripcion || 'Consulta en recepción para activar tu membresía.',
        precio: Number(profile.plan_precio || 0),
        fechaInicio: profile.fecha_inicio || null,
        fechaFin: profile.fecha_fin || null,
        diasRestantes: Math.max(0, diasRestantes),
        estado: activa ? 'Activa' : 'Vencida',
        activa
    };
}

export const socioService = {
    async getResumen(socioId) {
        const profile = await socioRepository.findProfileWithMembership(socioId);
        if (!profile) {
            throw new AppError('Perfil de socio no encontrado.', 404, 'SOCIO_NOT_FOUND');
        }

        const [rutinaRow, asistencias, proximaReserva] = await Promise.all([
            socioRepository.findActiveRoutine(socioId),
            socioRepository.findAttendanceStats(socioId),
            socioRepository.findUpcomingReservation(socioId)
        ]);

        const membresia = buildMembershipSummary(profile);
        const ejercicios = rutinaRow ? parseExercises(rutinaRow.ejercicios_json) : [];

        return {
            perfil: {
                id: profile.id,
                codigoSocio: `PF-${String(profile.id).padStart(4, '0')}`,
                nombre: profile.nombre,
                apellido: profile.apellido,
                nombreCompleto: `${profile.nombre} ${profile.apellido}`.trim(),
                dni: profile.dni,
                email: profile.email,
                telefono: profile.telefono || 'Sin registrar',
                fechaRegistro: profile.fecha_registro
            },
            membresia,
            rutinaActiva: rutinaRow
                ? {
                      id: rutinaRow.id,
                      nombre: rutinaRow.nombre,
                      frecuenciaSemanal: rutinaRow.frecuencia_semanal,
                      vigencia: rutinaRow.vigencia,
                      totalEjercicios: ejercicios.length,
                      entrenador: rutinaRow.entrenador_nombre
                          ? `${rutinaRow.entrenador_nombre} ${rutinaRow.entrenador_apellido || ''}`.trim()
                          : 'Coach Panda Fitness'
                  }
                : null,
            proximaClase: proximaReserva
                ? {
                      reservaId: proximaReserva.id,
                      claseId: proximaReserva.clase_id,
                      nombre: proximaReserva.nombre,
                      instructor: proximaReserva.instructor,
                      fecha: proximaReserva.fecha_clase,
                      horaInicio: formatTime(proximaReserva.hora_inicio),
                      horaFin: formatTime(proximaReserva.hora_fin),
                      sala: proximaReserva.sala
                  }
                : null,
            asistencias: {
                visitasMes: asistencias.visitasMes,
                visitasTotal: asistencias.visitasTotal,
                ultimaEntrada: asistencias.recientes[0]?.hora_entrada || null
            }
        };
    },

    async getRutina(socioId) {
        const [rutinaRow, notaRow] = await Promise.all([
            socioRepository.findActiveRoutine(socioId),
            socioRepository.findTrainerNote(socioId)
        ]);

        if (!rutinaRow) {
            return {
                rutina: null,
                notaEntrenador: notaRow?.nota || ''
            };
        }

        return {
            rutina: {
                id: rutinaRow.id,
                nombre: rutinaRow.nombre,
                frecuenciaSemanal: rutinaRow.frecuencia_semanal,
                vigencia: rutinaRow.vigencia,
                entrenador: rutinaRow.entrenador_nombre
                    ? `${rutinaRow.entrenador_nombre} ${rutinaRow.entrenador_apellido || ''}`.trim()
                    : 'Coach Panda Fitness',
                creadoEn: rutinaRow.creado_en,
                ejercicios: parseExercises(rutinaRow.ejercicios_json)
            },
            notaEntrenador: notaRow?.nota || ''
        };
    },

    async getClases(socioId, fecha) {
        const fechaConsulta = fecha || getTodayIso();
        const rows = await socioRepository.findGroupClassesForDate(socioId, fechaConsulta);

        const clases = rows.map((c) => {
            const inscritos = Number(c.inscritos || 0);
            const cupoMaximo = Number(c.cupo_maximo || 20);
            return {
                id: c.id,
                nombre: c.nombre,
                instructor: c.instructor,
                diaSemana: c.dia_semana,
                horaInicio: formatTime(c.hora_inicio),
                horaFin: formatTime(c.hora_fin),
                sala: c.sala,
                nivel: c.nivel,
                categoria: c.categoria,
                cupoMaximo,
                inscritos,
                cuposDisponibles: Math.max(0, cupoMaximo - inscritos),
                reservada: Boolean(c.mi_reserva_id),
                reservaId: c.mi_reserva_id || null
            };
        });

        return {
            fecha: fechaConsulta,
            clases
        };
    },

    async reservarClase(socioId, { clase_id, fecha_clase }) {
        const result = await socioRepository.createOrReactivateReservation({
            claseId: clase_id,
            socioId,
            fechaClase: fecha_clase
        });

        if (result.status === 'CLASS_NOT_FOUND') {
            throw new AppError('La clase seleccionada no existe o no está disponible.', 404, 'CLASS_NOT_FOUND');
        }
        if (result.status === 'ALREADY_RESERVED') {
            throw new AppError('Ya tienes una reserva confirmada para esta clase en esa fecha.', 409, 'ALREADY_RESERVED');
        }
        if (result.status === 'CLASS_FULL') {
            throw new AppError('Esta clase ya alcanzó su cupo máximo.', 409, 'CLASS_FULL');
        }

        return {
            mensaje: '¡Cupo reservado con éxito! Te esperamos en clase.',
            reservaId: result.id,
            claseId: clase_id,
            fechaClase: fecha_clase
        };
    },

    async cancelarReserva(socioId, reservaId) {
        const cancelled = await socioRepository.cancelReservation(reservaId, socioId);
        if (!cancelled) {
            throw new AppError('No se encontró una reserva activa con ese identificador.', 404, 'RESERVATION_NOT_FOUND');
        }
        return {
            mensaje: 'Tu reserva fue cancelada correctamente.'
        };
    },

    async getProgreso(socioId) {
        const [antropometria, asistencias, notaRow] = await Promise.all([
            socioRepository.findAnthropometryHistory(socioId),
            socioRepository.findAttendanceStats(socioId),
            socioRepository.findTrainerNote(socioId)
        ]);

        const logros = [
            {
                id: 'first-visit',
                titulo: 'Primer Entrenamiento',
                descripcion: 'Registraste tu primera asistencia en Panda Fitness.',
                desbloqueado: asistencias.visitasTotal >= 1,
                icono: 'ph-fire'
            },
            {
                id: 'consistency-5',
                titulo: 'Constancia Mensual',
                descripcion: 'Alcanza al menos 5 visitas durante el mes actual.',
                desbloqueado: asistencias.visitasMes >= 5,
                icono: 'ph-medal'
            },
            {
                id: 'anthropometry',
                titulo: 'Evaluación Física',
                descripcion: 'Completa tu primera medición antropométrica con un entrenador.',
                desbloqueado: antropometria.length >= 1,
                icono: 'ph-heartbeat'
            },
            {
                id: 'club-20',
                titulo: 'Atleta Panda',
                descripcion: 'Acumula 20 asistencias totales en el gimnasio.',
                desbloqueado: asistencias.visitasTotal >= 20,
                icono: 'ph-trophy'
            }
        ];

        return {
            ultimaMedicion: antropometria[0] || null,
            historialAntropometria: antropometria,
            asistencias,
            notaEntrenador: notaRow?.nota || '',
            logros
        };
    },

    async getFinanzas(socioId) {
        const profile = await socioRepository.findProfileWithMembership(socioId);
        if (!profile) {
            throw new AppError('Perfil de socio no encontrado.', 404, 'SOCIO_NOT_FOUND');
        }

        const { pagos, compras } = await socioRepository.findPaymentsHistory(socioId);
        const recibos = [
            ...pagos.map((p) => ({
                id: `PAG-${p.id}`,
                tipo: 'Membresía',
                concepto: p.concepto,
                monto: Number(p.monto || 0),
                metodoPago: p.metodo_pago || 'efectivo',
                fecha: p.fecha_pago
            })),
            ...compras.map((c) => ({
                id: `VTA-${c.id}`,
                tipo: 'Tienda',
                concepto: c.concepto,
                monto: Number(c.monto || 0),
                metodoPago: c.metodo_pago || 'efectivo',
                fecha: c.fecha_pago
            }))
        ].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

        return {
            membresia: buildMembershipSummary(profile),
            recibos
        };
    }
};
