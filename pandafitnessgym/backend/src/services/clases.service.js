import { clasesRepository } from '../repositories/clases.repository.js';
import { AppError } from '../utils/AppError.js';

const WEEKDAYS_ORDER = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

function normalizeText(str) {
    return String(str || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

export function getTodayIsoLocal(now = new Date()) {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseIsoDateLocal(fechaIso) {
    const match = String(fechaIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function claseAplicaEnFecha(diaSemanaStr, fechaIso) {
    const date = parseIsoDateLocal(fechaIso);
    if (!date) return true;
    const dayIndex = date.getDay(); // 0 = domingo ... 6 = sabado
    const text = normalizeText(diaSemanaStr);

    if (!text || text.includes('todos')) return true;

    const rangeMatch = text.match(
        /(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?\s+a\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado)s?/
    );
    if (rangeMatch) {
        const start = WEEKDAYS_ORDER.indexOf(rangeMatch[1]);
        const end = WEEKDAYS_ORDER.indexOf(rangeMatch[2]);
        if (start !== -1 && end !== -1) {
            if (start <= end) {
                return dayIndex >= start && dayIndex <= end;
            }
            return dayIndex >= start || dayIndex <= end;
        }
    }

    const matchedDays = WEEKDAYS_ORDER.reduce((acc, dayName, idx) => {
        if (text.includes(dayName)) acc.push(idx);
        return acc;
    }, []);

    if (matchedDays.length === 0) return true;
    return matchedDays.includes(dayIndex);
}

export function calcularEstadoHorario(fechaIso, horaInicio, horaFin, now = new Date()) {
    const todayIso = getTodayIsoLocal(now);
    if (fechaIso < todayIso) return 'finalizada';
    if (fechaIso > todayIso) return 'proxima';

    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const nowTime = `${hh}:${mm}:${ss}`;

    const start = String(horaInicio || '00:00:00').slice(0, 8);
    const end = String(horaFin || '23:59:59').slice(0, 8);

    if (nowTime >= end) return 'finalizada';
    if (nowTime >= start && nowTime < end) return 'en_curso';
    return 'proxima';
}

function formatTimeShort(timeStr) {
    return String(timeStr || '').slice(0, 5);
}

function formatClaseDto(row, fechaIso = null, now = new Date()) {
    const entrenadorNombre = row.entrenador_nombre
        ? `${row.entrenador_nombre} ${row.entrenador_apellido || ''}`.trim()
        : null;
    const cupoMaximo = Number(row.cupo_maximo || 0);
    const inscritos = Number(row.inscritos || 0);
    const asistentes = Number(row.asistentes || 0);
    const cuposDisponibles = Math.max(0, cupoMaximo - inscritos);
    const ocupacionPorcentaje = cupoMaximo > 0 ? Math.min(100, Math.round((inscritos / cupoMaximo) * 100)) : 0;

    return {
        id: row.id,
        nombre: row.nombre,
        instructor: row.instructor,
        entrenadorId: row.entrenador_id ? Number(row.entrenador_id) : null,
        entrenadorNombre,
        diaSemana: row.dia_semana,
        horaInicio: formatTimeShort(row.hora_inicio),
        horaFin: formatTimeShort(row.hora_fin),
        sala: row.sala,
        cupoMaximo,
        nivel: row.nivel,
        categoria: row.categoria,
        activo: Boolean(row.activo),
        reservasVigentes: Number(row.reservas_vigentes || 0),
        inscritos,
        asistentes,
        cuposDisponibles,
        ocupacionPorcentaje,
        estadoHorario: fechaIso
            ? calcularEstadoHorario(fechaIso, row.hora_inicio, row.hora_fin, now)
            : null
    };
}

function formatInscritoDto(row) {
    const nombreCompleto = `${row.nombre || ''} ${row.apellido || ''}`.trim();
    const iniciales =
        nombreCompleto
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase() || 'SO';

    return {
        reservaId: row.reserva_id,
        socioId: row.socio_id,
        nombre: nombreCompleto,
        iniciales,
        dni: row.dni,
        telefono: row.telefono || '',
        codigoSocio: row.codigo_socio || `PF-${String(row.socio_id).padStart(4, '0')}`,
        plan: row.plan_nombre || 'Membresía Activa',
        estado: row.estado,
        asistio: row.estado === 'asistio',
        creadoEn: row.creado_en
    };
}

function isSocioMembershipActive(socio, now = new Date()) {
    if (!socio || !socio.activo || !socio.membresia_id || socio.estado_membresia !== 'activo') {
        return false;
    }
    const todayIso = getTodayIsoLocal(now);
    const fechaFinStr =
        socio.fecha_fin instanceof Date
            ? getTodayIsoLocal(socio.fecha_fin)
            : String(socio.fecha_fin || '').slice(0, 10);
    return Boolean(fechaFinStr && fechaFinStr >= todayIso);
}

export function createClasesService(repo) {
    async function resolveEntrenadorData(entrenadorId) {
        if (!entrenadorId) {
            throw new AppError(
                'Debes asignar un entrenador registrado de la base de datos a la clase.',
                400,
                'TRAINER_REQUIRED'
            );
        }

        const trainer = await repo.findEntrenadorById(entrenadorId);
        if (!trainer) {
            throw new AppError(
                'El entrenador seleccionado no existe en el sistema.',
                404,
                'TRAINER_NOT_FOUND'
            );
        }
        if (!trainer.activo) {
            throw new AppError(
                'El entrenador seleccionado se encuentra inactivo. Elige un entrenador activo.',
                400,
                'TRAINER_INACTIVE'
            );
        }

        const fullName = `${trainer.nombre} ${trainer.apellido || ''}`.trim();
        return {
            entrenador_id: trainer.id,
            instructor: fullName
        };
    }

    return {
        // ==================== GESTIÓN DE CLASES (ADMIN Y RECEPCIÓN) ====================
        async getAdminCatalogo() {
            const [clasesRows, entrenadoresRows] = await Promise.all([
                repo.findAllAdmin(),
                repo.findEntrenadoresActivos()
            ]);

            return {
                clases: clasesRows.map((row) => formatClaseDto(row)),
                entrenadores: entrenadoresRows.map((t) => ({
                    id: t.id,
                    nombre: `${t.nombre} ${t.apellido || ''}`.trim(),
                    email: t.email,
                    especialidad: t.especialidad || 'Entrenamiento General'
                }))
            };
        },

        async createClaseAdmin(payload) {
            const entrenadorInfo = await resolveEntrenadorData(payload.entrenador_id);
            const created = await repo.createClase({
                ...payload,
                ...entrenadorInfo,
                activo: payload.activo ?? true
            });
            return {
                clase: formatClaseDto(created),
                mensaje: `Clase "${created.nombre}" creada y asignada a ${entrenadorInfo.instructor}.`
            };
        },

        async updateClaseAdmin(claseId, payload) {
            const existing = await repo.findClaseById(claseId);
            if (!existing) {
                throw new AppError('La clase grupal no existe.', 404, 'CLASS_NOT_FOUND');
            }
            const entrenadorInfo = await resolveEntrenadorData(payload.entrenador_id);
            const updated = await repo.updateClase(claseId, {
                ...payload,
                ...entrenadorInfo,
                activo: payload.activo ?? Boolean(existing.activo)
            });
            return {
                clase: formatClaseDto(updated),
                mensaje: `Clase "${updated.nombre}" actualizada correctamente.`
            };
        },

        async toggleClaseEstadoAdmin(claseId, activo) {
            const updated = await repo.setClaseActivo(claseId, activo);
            if (!updated) {
                throw new AppError('La clase grupal no existe.', 404, 'CLASS_NOT_FOUND');
            }
            return {
                clase: formatClaseDto(updated),
                mensaje: activo
                    ? `Clase "${updated.nombre}" activada.`
                    : `Clase "${updated.nombre}" desactivada.`
            };
        },

        // ==================== RECEPCIÓN ====================
        async getAgendaRecepcion(fechaParam, now = new Date()) {
            const fecha = fechaParam || getTodayIsoLocal(now);
            const rows = await repo.findAgendaPorFecha({ fecha });
            const clases = rows
                .filter((row) => claseAplicaEnFecha(row.dia_semana, fecha))
                .map((row) => formatClaseDto(row, fecha, now));

            return { fecha, clases };
        },

        async getInscritosRecepcion(claseId, fechaParam, now = new Date()) {
            const fecha = fechaParam || getTodayIsoLocal(now);
            const clase = await repo.findClaseById(claseId);
            if (!clase) {
                throw new AppError('La clase grupal no existe.', 404, 'CLASS_NOT_FOUND');
            }
            const rows = await repo.findInscritosDeClase({ claseId, fecha });
            const inscritos = rows.map(formatInscritoDto);
            const asistentes = inscritos.filter((i) => i.asistio).length;

            return {
                fecha,
                clase: formatClaseDto(
                    { ...clase, inscritos: inscritos.length, asistentes },
                    fecha,
                    now
                ),
                inscritos,
                resumen: {
                    totalInscritos: inscritos.length,
                    asistentes,
                    pendientes: inscritos.length - asistentes,
                    cupoMaximo: Number(clase.cupo_maximo || 0),
                    cuposDisponibles: Math.max(0, Number(clase.cupo_maximo || 0) - inscritos.length)
                }
            };
        },

        async inscribirSocioRecepcion({ claseId, socioId, fechaClase }, now = new Date()) {
            const socio = await repo.findSocioMembershipStatus(socioId);
            if (!socio) {
                throw new AppError('El socio seleccionado no existe.', 404, 'MEMBER_NOT_FOUND');
            }

            if (!isSocioMembershipActive(socio, now)) {
                throw new AppError(
                    'El socio no cuenta con una membresía activa y vigente para inscribirse en clases.',
                    400,
                    'MEMBERSHIP_REQUIRED'
                );
            }

            const result = await repo.inscribirSocioTransaccional({ claseId, socioId, fechaClase });

            if (result.status === 'CLASS_NOT_FOUND') {
                throw new AppError('La clase seleccionada no existe o está inactiva.', 404, 'CLASS_NOT_FOUND');
            }
            if (result.status === 'ALREADY_RESERVED') {
                throw new AppError('Este socio ya se encuentra inscrito en la clase para esa fecha.', 409, 'ALREADY_RESERVED');
            }
            if (result.status === 'CLASS_FULL') {
                throw new AppError('No quedan cupos disponibles para esta clase.', 409, 'CLASS_FULL');
            }

            return {
                reservaId: result.id,
                claseId,
                socioId,
                fechaClase,
                mensaje: `${socio.nombre} ${socio.apellido || ''}`.trim() + ' inscrito correctamente en la clase.'
            };
        },

        async cancelarReservaRecepcion(reservaId) {
            const ok = await repo.cancelarReservaRecepcion(reservaId);
            if (!ok) {
                throw new AppError(
                    'La reserva no existe, ya fue cancelada o ya tiene asistencia marcada por el entrenador.',
                    404,
                    'RESERVATION_NOT_CANCELABLE'
                );
            }
            return {
                reservaId,
                mensaje: 'Reserva cancelada y cupo liberado correctamente.'
            };
        },

        // ==================== ENTRENADOR ====================
        async getAgendaEntrenador(entrenadorId, fechaParam, now = new Date()) {
            const fecha = fechaParam || getTodayIsoLocal(now);
            const rows = await repo.findAgendaPorFecha({ fecha, entrenadorId });
            const clases = rows
                .filter((row) => claseAplicaEnFecha(row.dia_semana, fecha))
                .map((row) => formatClaseDto(row, fecha, now));

            return { fecha, clases };
        },

        async getListaAsistenciaEntrenador({ claseId, entrenadorId, fechaParam }, now = new Date()) {
            const fecha = fechaParam || getTodayIsoLocal(now);
            const clase = await repo.findClaseById(claseId);
            if (!clase) {
                throw new AppError('La clase grupal no existe.', 404, 'CLASS_NOT_FOUND');
            }
            if (Number(clase.entrenador_id) !== Number(entrenadorId)) {
                throw new AppError(
                    'Solo el entrenador asignado a esta clase puede consultar y tomar su asistencia.',
                    403,
                    'CLASS_FORBIDDEN_TRAINER'
                );
            }

            const rows = await repo.findInscritosDeClase({ claseId, fecha });
            const alumnos = rows.map(formatInscritoDto);
            const presentes = alumnos.filter((a) => a.asistio).length;

            return {
                fecha,
                clase: formatClaseDto(
                    { ...clase, inscritos: alumnos.length, asistentes: presentes },
                    fecha,
                    now
                ),
                alumnos,
                resumen: {
                    totalInscritos: alumnos.length,
                    presentes,
                    ausentes: alumnos.length - presentes
                }
            };
        },

        async guardarAsistenciaEntrenador({ claseId, entrenadorId, fechaClase, asistencias }, now = new Date()) {
            const clase = await repo.findClaseById(claseId);
            if (!clase) {
                throw new AppError('La clase grupal no existe.', 404, 'CLASS_NOT_FOUND');
            }
            if (Number(clase.entrenador_id) !== Number(entrenadorId)) {
                throw new AppError(
                    'Solo el entrenador asignado a esta clase puede registrar la asistencia.',
                    403,
                    'CLASS_FORBIDDEN_TRAINER'
                );
            }

            await repo.actualizarAsistenciasClase({ claseId, fechaClase, asistencias });
            const listaActualizada = await this.getListaAsistenciaEntrenador(
                { claseId, entrenadorId, fechaParam: fechaClase },
                now
            );

            return {
                ...listaActualizada,
                mensaje: `Asistencia guardada (${listaActualizada.resumen.presentes}/${listaActualizada.resumen.totalInscritos} presentes).`
            };
        }
    };
}

export const clasesService = createClasesService(clasesRepository);
