import pool from '../config/db.js';
import { clasesService } from '../services/clases.service.js';
import { sendSuccess } from '../utils/response.js';

export const getResumenEntrenador = async (req, res, next) => {
    try {
        const [[aforoRow]] = await pool.query(
            'SELECT COUNT(*) AS enSala FROM asistencias WHERE hora_salida IS NULL'
        );
        const [[capRow]] = await pool.query(
            "SELECT valor FROM configuracion WHERE clave = 'max_capacidad' LIMIT 1"
        );
        const [[sociosRow]] = await pool.query(
            'SELECT COUNT(*) AS totalSocios FROM usuarios WHERE rol_id = 4 AND activo = 1'
        );
        const [[rutinasRow]] = await pool.query(
            'SELECT COUNT(*) AS totalRutinas FROM rutinas WHERE entrenador_id = ? AND activa = 1',
            [req.user.id]
        );
        const [[asistenciasHoyRow]] = await pool.query(
            'SELECT COUNT(*) AS asistenciasHoy FROM asistencias WHERE DATE(hora_entrada) = CURDATE()'
        );

        const enSala = Number(aforoRow?.enSala || 0);
        const maxCapacidad = Number(capRow?.valor || 50);
        const porcentajeAforo =
            maxCapacidad > 0 ? Math.min(100, Math.round((enSala / maxCapacidad) * 100)) : 0;

        return sendSuccess(res, {
            resumen: {
                enSala,
                maxCapacidad,
                porcentajeAforo,
                totalSocios: Number(sociosRow?.totalSocios || 0),
                rutinasAsignadas: Number(rutinasRow?.totalRutinas || 0),
                asistenciasHoy: Number(asistenciasHoyRow?.asistenciasHoy || 0)
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const getAlumnosEntrenador = async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.activo, u.fecha_registro,
                    pm.nombre AS plan_nombre,
                    m.estado AS membresia_estado,
                    (
                        SELECT a.hora_entrada
                        FROM asistencias a
                        WHERE a.usuario_id = u.id AND a.hora_salida IS NULL
                        ORDER BY a.hora_entrada DESC
                        LIMIT 1
                    ) AS hora_entrada_activa,
                    (
                        SELECT a2.hora_entrada
                        FROM asistencias a2
                        WHERE a2.usuario_id = u.id
                        ORDER BY a2.hora_entrada DESC
                        LIMIT 1
                    ) AS ultima_asistencia,
                    (
                        SELECT r.nombre
                        FROM rutinas r
                        WHERE r.socio_id = u.id AND r.activa = 1
                        ORDER BY r.creado_en DESC
                        LIMIT 1
                    ) AS rutina_activa,
                    (
                        SELECT r2.entrenador_id
                        FROM rutinas r2
                        WHERE r2.socio_id = u.id AND r2.activa = 1
                        ORDER BY r2.creado_en DESC
                        LIMIT 1
                    ) AS rutina_entrenador_id
             FROM usuarios u
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE u.rol_id = 4 AND u.activo = 1
             ORDER BY hora_entrada_activa DESC, u.id DESC`
        );

        const alumnos = rows.map((r) => {
            const enSala = Boolean(r.hora_entrada_activa);
            const horaEntradaStr = r.hora_entrada_activa
                ? new Date(r.hora_entrada_activa).toLocaleTimeString('es-PE', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true
                  })
                : null;
            const ultimaStr = r.ultima_asistencia
                ? new Date(r.ultima_asistencia).toLocaleDateString('es-PE', {
                      day: '2-digit',
                      month: 'short'
                  })
                : 'Sin registros';

            const nombreCompleto = `${r.nombre || ''} ${r.apellido || ''}`.trim();
            const iniciales = nombreCompleto
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

            return {
                id: r.id,
                nombre: nombreCompleto,
                iniciales: iniciales || 'SO',
                dni: r.dni,
                email: r.email,
                telefono: r.telefono || '',
                plan: r.plan_nombre || 'Membresía Activa',
                estado: enSala ? 'en_sala' : 'ausente',
                estadoLabel: enSala ? 'En Sala' : ultimaStr,
                horaEntrada: horaEntradaStr,
                asesorado: Number(r.rutina_entrenador_id) === Number(req.user.id),
                rutinaActiva: r.rutina_activa || 'Sin rutina asignada',
                fechaRegistro: r.fecha_registro
            };
        });

        return sendSuccess(res, { alumnos });
    } catch (error) {
        return next(error);
    }
};

export const getFichaAlumno = async (req, res, next) => {
    try {
        const socioId = req.params.id;

        const [rutinasRows] = await pool.query(
            `SELECT id, nombre, frecuencia_semanal, vigencia, ejercicios_json, activa, creado_en
             FROM rutinas
             WHERE socio_id = ?
             ORDER BY creado_en DESC
             LIMIT 10`,
            [socioId]
        );

        const [antroRows] = await pool.query(
            `SELECT id, peso_kg, estatura_cm, cintura_cm, pecho_cm, imc, fecha_registro
             FROM antropometria
             WHERE socio_id = ?
             ORDER BY fecha_registro DESC
             LIMIT 5`,
            [socioId]
        );

        const [notaRows] = await pool.query(
            'SELECT nota, actualizado_en FROM notas_entrenador WHERE socio_id = ? LIMIT 1',
            [socioId]
        );

        const rutinas = rutinasRows.map((r) => {
            let ejercicios = [];
            try {
                ejercicios = JSON.parse(r.ejercicios_json);
            } catch {
                ejercicios = [];
            }
            return {
                id: r.id,
                nombre: r.nombre,
                frecuenciaSemanal: r.frecuencia_semanal,
                vigencia: r.vigencia,
                ejercicios,
                activa: Boolean(r.activa),
                creadoEn: r.creado_en
            };
        });

        return sendSuccess(res, {
            ficha: {
                rutinas,
                antropometria: antroRows[0] || null,
                historialAntropometria: antroRows,
                nota: notaRows[0]?.nota || ''
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const guardarAntropometria = async (req, res, next) => {
    try {
        const socioId = req.params.id;
        const { peso_kg, estatura_cm, cintura_cm, pecho_cm } = req.body;

        const alturaM = estatura_cm / 100;
        const imc = Number((peso_kg / (alturaM * alturaM)).toFixed(1));

        const [result] = await pool.query(
            `INSERT INTO antropometria (socio_id, entrenador_id, peso_kg, estatura_cm, cintura_cm, pecho_cm, imc)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                socioId,
                req.user.id,
                peso_kg,
                estatura_cm,
                cintura_cm ?? null,
                pecho_cm ?? null,
                imc
            ]
        );

        return sendSuccess(
            res,
            {
                mensaje: 'Medidas antropométricas guardadas correctamente.',
                registro: {
                    id: result.insertId,
                    socio_id: socioId,
                    peso_kg,
                    estatura_cm,
                    cintura_cm: cintura_cm ?? null,
                    pecho_cm: pecho_cm ?? null,
                    imc
                }
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const guardarNotaAlumno = async (req, res, next) => {
    try {
        const socioId = req.params.id;
        const { nota } = req.body;

        await pool.query(
            `INSERT INTO notas_entrenador (socio_id, entrenador_id, nota)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE entrenador_id = VALUES(entrenador_id), nota = VALUES(nota)`,
            [socioId, req.user.id, nota]
        );

        return sendSuccess(res, {
            mensaje: 'Anotación guardada en la ficha del alumno.'
        });
    } catch (error) {
        return next(error);
    }
};

export const getEjercicios = async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, nombre, grupo_muscular, equipamiento, creado_en FROM ejercicios ORDER BY id DESC'
        );
        return sendSuccess(res, { ejercicios: rows });
    } catch (error) {
        return next(error);
    }
};

export const createEjercicio = async (req, res, next) => {
    try {
        const { nombre, grupo_muscular, equipamiento } = req.body;

        const [result] = await pool.query(
            'INSERT INTO ejercicios (nombre, grupo_muscular, equipamiento, creado_por) VALUES (?, ?, ?, ?)',
            [nombre, grupo_muscular, equipamiento, req.user.id]
        );

        return sendSuccess(
            res,
            {
                mensaje: `"${nombre}" fue añadido a la biblioteca.`,
                ejercicio: {
                    id: result.insertId,
                    nombre,
                    grupo_muscular,
                    equipamiento
                }
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const asignarRutina = async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const { socio_id, nombre, frecuencia_semanal, vigencia, ejercicios } = req.body;

        await conn.query('UPDATE rutinas SET activa = 0 WHERE socio_id = ?', [socio_id]);

        const [result] = await conn.query(
            `INSERT INTO rutinas (socio_id, entrenador_id, nombre, frecuencia_semanal, vigencia, ejercicios_json, activa)
             VALUES (?, ?, ?, ?, ?, ?, 1)`,
            [socio_id, req.user.id, nombre, frecuencia_semanal, vigencia, JSON.stringify(ejercicios)]
        );

        await conn.commit();

        return sendSuccess(
            res,
            {
                mensaje: `Rutina "${nombre}" asignada correctamente.`,
                rutina: {
                    id: result.insertId,
                    socio_id,
                    nombre,
                    frecuencia_semanal,
                    vigencia,
                    ejercicios
                }
            },
            201
        );
    } catch (error) {
        await conn.rollback();
        return next(error);
    } finally {
        conn.release();
    }
};

export const getNovedadesSala = async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT n.id, n.nota, n.creado_en, u.nombre, u.apellido
             FROM novedades_sala n
             INNER JOIN usuarios u ON n.entrenador_id = u.id
             ORDER BY n.creado_en DESC
             LIMIT 10`
        );

        return sendSuccess(res, {
            novedades: rows.map((r) => ({
                id: r.id,
                nota: r.nota,
                autor: `${r.nombre} ${r.apellido}`.trim(),
                creadoEn: r.creado_en
            }))
        });
    } catch (error) {
        return next(error);
    }
};

export const crearNovedadSala = async (req, res, next) => {
    try {
        const { nota } = req.body;

        const [result] = await pool.query(
            'INSERT INTO novedades_sala (entrenador_id, nota) VALUES (?, ?)',
            [req.user.id, nota]
        );

        return sendSuccess(
            res,
            {
                mensaje: 'Se registró la nota en el cuaderno de novedades.',
                novedad: {
                    id: result.insertId,
                    nota,
                    creadoEn: new Date().toISOString()
                }
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const getAgendaClasesEntrenador = async (req, res, next) => {
    try {
        const { fecha } = req.validatedQuery || req.query;
        const data = await clasesService.getAgendaEntrenador(req.user.id, fecha);
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const getListaAsistenciaClaseEntrenador = async (req, res, next) => {
    try {
        const { fecha } = req.validatedQuery || req.query;
        const data = await clasesService.getListaAsistenciaEntrenador({
            claseId: Number(req.params.id),
            entrenadorId: req.user.id,
            fechaParam: fecha
        });
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};

export const guardarAsistenciaClaseEntrenador = async (req, res, next) => {
    try {
        const data = await clasesService.guardarAsistenciaEntrenador({
            claseId: Number(req.params.id),
            entrenadorId: req.user.id,
            fechaClase: req.body.fecha_clase,
            asistencias: req.body.asistencias
        });
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};
