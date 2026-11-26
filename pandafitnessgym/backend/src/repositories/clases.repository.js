import pool from '../config/db.js';

export const clasesRepository = {
    async findAllAdmin() {
        const [rows] = await pool.query(
            `SELECT c.id, c.nombre, c.instructor, c.entrenador_id, c.dia_semana,
                    c.hora_inicio, c.hora_fin, c.sala, c.cupo_maximo, c.nivel,
                    c.categoria, c.activo, c.creado_en,
                    u.nombre AS entrenador_nombre, u.apellido AS entrenador_apellido, u.activo AS entrenador_activo,
                    (
                        SELECT COUNT(*)
                        FROM reservas_clases rc
                        WHERE rc.clase_id = c.id
                          AND rc.fecha_clase >= CURDATE()
                          AND rc.estado IN ('confirmada', 'asistio')
                    ) AS reservas_vigentes
             FROM clases_grupales c
             LEFT JOIN usuarios u ON c.entrenador_id = u.id
             ORDER BY c.activo DESC, c.hora_inicio ASC, c.id DESC`
        );
        return rows;
    },

    async findEntrenadoresActivos() {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.email, pe.especialidad
             FROM usuarios u
             LEFT JOIN perfil_entrenadores pe ON pe.usuario_id = u.id
             WHERE u.rol_id = 2 AND u.activo = 1
             ORDER BY u.nombre ASC, u.apellido ASC`
        );
        return rows;
    },

    async findEntrenadorById(entrenadorId) {
        const [rows] = await pool.query(
            `SELECT id, nombre, apellido, activo
             FROM usuarios
             WHERE id = ? AND rol_id = 2
             LIMIT 1`,
            [entrenadorId]
        );
        return rows[0] || null;
    },

    async findClaseById(claseId) {
        const [rows] = await pool.query(
            `SELECT c.id, c.nombre, c.instructor, c.entrenador_id, c.dia_semana,
                    c.hora_inicio, c.hora_fin, c.sala, c.cupo_maximo, c.nivel,
                    c.categoria, c.activo,
                    u.nombre AS entrenador_nombre, u.apellido AS entrenador_apellido
             FROM clases_grupales c
             LEFT JOIN usuarios u ON c.entrenador_id = u.id
             WHERE c.id = ?
             LIMIT 1`,
            [claseId]
        );
        return rows[0] || null;
    },

    async createClase(data) {
        const [result] = await pool.query(
            `INSERT INTO clases_grupales
                (nombre, instructor, entrenador_id, dia_semana, hora_inicio, hora_fin, sala, cupo_maximo, nivel, categoria, activo)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                data.nombre,
                data.instructor,
                data.entrenador_id,
                data.dia_semana,
                data.hora_inicio,
                data.hora_fin,
                data.sala,
                data.cupo_maximo,
                data.nivel,
                data.categoria,
                data.activo ? 1 : 0
            ]
        );
        return this.findClaseById(result.insertId);
    },

    async updateClase(claseId, data) {
        await pool.query(
            `UPDATE clases_grupales
             SET nombre = ?, instructor = ?, entrenador_id = ?, dia_semana = ?,
                 hora_inicio = ?, hora_fin = ?, sala = ?, cupo_maximo = ?,
                 nivel = ?, categoria = ?, activo = ?
             WHERE id = ?`,
            [
                data.nombre,
                data.instructor,
                data.entrenador_id,
                data.dia_semana,
                data.hora_inicio,
                data.hora_fin,
                data.sala,
                data.cupo_maximo,
                data.nivel,
                data.categoria,
                data.activo ? 1 : 0,
                claseId
            ]
        );
        return this.findClaseById(claseId);
    },

    async setClaseActivo(claseId, activo) {
        const [result] = await pool.query(
            'UPDATE clases_grupales SET activo = ? WHERE id = ?',
            [activo ? 1 : 0, claseId]
        );
        if (result.affectedRows === 0) return null;
        return this.findClaseById(claseId);
    },

    async findAgendaPorFecha({ fecha, entrenadorId = null }) {
        const params = [fecha, fecha];
        let entrenadorFilter = '';
        if (entrenadorId) {
            entrenadorFilter = 'AND c.entrenador_id = ?';
            params.push(entrenadorId);
        }

        const [rows] = await pool.query(
            `SELECT c.id, c.nombre, c.instructor, c.entrenador_id, c.dia_semana,
                    c.hora_inicio, c.hora_fin, c.sala, c.cupo_maximo, c.nivel,
                    c.categoria, c.activo,
                    u.nombre AS entrenador_nombre, u.apellido AS entrenador_apellido,
                    (
                        SELECT COUNT(*)
                        FROM reservas_clases rc
                        WHERE rc.clase_id = c.id
                          AND rc.fecha_clase = ?
                          AND rc.estado IN ('confirmada', 'asistio')
                    ) AS inscritos,
                    (
                        SELECT COUNT(*)
                        FROM reservas_clases rc2
                        WHERE rc2.clase_id = c.id
                          AND rc2.fecha_clase = ?
                          AND rc2.estado = 'asistio'
                    ) AS asistentes
             FROM clases_grupales c
             LEFT JOIN usuarios u ON c.entrenador_id = u.id
             WHERE c.activo = 1
             ${entrenadorFilter}
             ORDER BY c.hora_inicio ASC, c.id ASC`,
            params
        );
        return rows;
    },

    async findInscritosDeClase({ claseId, fecha }) {
        const [rows] = await pool.query(
            `SELECT rc.id AS reserva_id, rc.clase_id, rc.socio_id, rc.fecha_clase,
                    rc.estado, rc.creado_en,
                    u.nombre, u.apellido, u.dni, u.telefono,
                    ps.codigo_socio,
                    COALESCE(pm.nombre, 'Membresía Activa') AS plan_nombre
             FROM reservas_clases rc
             INNER JOIN usuarios u ON rc.socio_id = u.id
             LEFT JOIN perfil_socios ps ON ps.usuario_id = u.id
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE rc.clase_id = ?
               AND rc.fecha_clase = ?
               AND rc.estado IN ('confirmada', 'asistio')
             ORDER BY rc.creado_en ASC`,
            [claseId, fecha]
        );
        return rows;
    },

    async findSocioMembershipStatus(socioId) {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.activo,
                    m.id AS membresia_id, m.fecha_fin, m.estado AS estado_membresia
             FROM usuarios u
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             WHERE u.id = ? AND u.rol_id = 4
             LIMIT 1`,
            [socioId]
        );
        return rows[0] || null;
    },

    async inscribirSocioTransaccional({ claseId, socioId, fechaClase }) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [[classRow]] = await conn.query(
                'SELECT id, cupo_maximo FROM clases_grupales WHERE id = ? AND activo = 1 LIMIT 1 FOR UPDATE',
                [claseId]
            );
            if (!classRow) {
                await conn.rollback();
                return { status: 'CLASS_NOT_FOUND' };
            }

            const [existing] = await conn.query(
                `SELECT id, estado
                 FROM reservas_clases
                 WHERE clase_id = ? AND socio_id = ? AND fecha_clase = ?
                 LIMIT 1 FOR UPDATE`,
                [claseId, socioId, fechaClase]
            );

            if (existing.length > 0 && ['confirmada', 'asistio'].includes(existing[0].estado)) {
                await conn.rollback();
                return { status: 'ALREADY_RESERVED', id: existing[0].id };
            }

            const [[countRow]] = await conn.query(
                `SELECT COUNT(*) AS inscritos
                 FROM reservas_clases
                 WHERE clase_id = ? AND fecha_clase = ? AND estado IN ('confirmada', 'asistio')`,
                [claseId, fechaClase]
            );

            if (Number(countRow?.inscritos || 0) >= Number(classRow.cupo_maximo)) {
                await conn.rollback();
                return { status: 'CLASS_FULL' };
            }

            let reservaId;
            if (existing.length > 0) {
                await conn.query(
                    "UPDATE reservas_clases SET estado = 'confirmada' WHERE id = ?",
                    [existing[0].id]
                );
                reservaId = existing[0].id;
            } else {
                const [insertResult] = await conn.query(
                    `INSERT INTO reservas_clases (clase_id, socio_id, fecha_clase, estado)
                     VALUES (?, ?, ?, 'confirmada')`,
                    [claseId, socioId, fechaClase]
                );
                reservaId = insertResult.insertId;
            }

            await conn.commit();
            return { status: 'OK', id: reservaId };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    async cancelarReservaRecepcion(reservaId) {
        const [result] = await pool.query(
            `UPDATE reservas_clases
             SET estado = 'cancelada'
             WHERE id = ? AND estado = 'confirmada'`,
            [reservaId]
        );
        return result.affectedRows > 0;
    },

    async actualizarAsistenciasClase({ claseId, fechaClase, asistencias }) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            let actualizados = 0;
            for (const item of asistencias) {
                const nuevoEstado = item.asistio ? 'asistio' : 'confirmada';
                const [res] = await conn.query(
                    `UPDATE reservas_clases
                     SET estado = ?
                     WHERE id = ?
                       AND clase_id = ?
                       AND fecha_clase = ?
                       AND estado IN ('confirmada', 'asistio')`,
                    [nuevoEstado, item.reserva_id, claseId, fechaClase]
                );
                actualizados += res.affectedRows;
            }

            await conn.commit();
            return actualizados;
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    }
};
