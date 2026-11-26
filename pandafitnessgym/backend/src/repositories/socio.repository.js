import pool from '../config/db.js';

export const socioRepository = {
    async findProfileWithMembership(socioId) {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.activo, u.fecha_registro,
                    m.id AS membresia_id, m.fecha_inicio, m.fecha_fin, m.estado AS membresia_estado,
                    pm.id AS plan_id, pm.nombre AS plan_nombre, pm.duracion_dias AS plan_duracion,
                    pm.precio AS plan_precio, pm.descripcion AS plan_descripcion
             FROM usuarios u
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE u.id = ? AND u.rol_id = 4
             LIMIT 1`,
            [socioId]
        );
        return rows[0] || null;
    },

    async findActiveRoutine(socioId) {
        const [rows] = await pool.query(
            `SELECT r.id, r.nombre, r.frecuencia_semanal, r.vigencia, r.ejercicios_json, r.activa, r.creado_en,
                    u.nombre AS entrenador_nombre, u.apellido AS entrenador_apellido
             FROM rutinas r
             LEFT JOIN usuarios u ON r.entrenador_id = u.id
             WHERE r.socio_id = ? AND r.activa = 1
             ORDER BY r.creado_en DESC
             LIMIT 1`,
            [socioId]
        );
        return rows[0] || null;
    },

    async findAttendanceStats(socioId) {
        const [[mesRow]] = await pool.query(
            `SELECT COUNT(*) AS visitasMes
             FROM asistencias
             WHERE usuario_id = ?
               AND YEAR(hora_entrada) = YEAR(CURDATE())
               AND MONTH(hora_entrada) = MONTH(CURDATE())`,
            [socioId]
        );
        const [[totalRow]] = await pool.query(
            'SELECT COUNT(*) AS visitasTotal FROM asistencias WHERE usuario_id = ?',
            [socioId]
        );
        const [recentRows] = await pool.query(
            `SELECT id, hora_entrada, hora_salida
             FROM asistencias
             WHERE usuario_id = ?
             ORDER BY hora_entrada DESC
             LIMIT 15`,
            [socioId]
        );

        return {
            visitasMes: Number(mesRow?.visitasMes || 0),
            visitasTotal: Number(totalRow?.visitasTotal || 0),
            recientes: recentRows
        };
    },

    async findAnthropometryHistory(socioId) {
        const [rows] = await pool.query(
            `SELECT id, peso_kg, estatura_cm, cintura_cm, pecho_cm, imc, fecha_registro
             FROM antropometria
             WHERE socio_id = ?
             ORDER BY fecha_registro DESC
             LIMIT 12`,
            [socioId]
        );
        return rows;
    },

    async findTrainerNote(socioId) {
        const [rows] = await pool.query(
            'SELECT nota, actualizado_en FROM notas_entrenador WHERE socio_id = ? LIMIT 1',
            [socioId]
        );
        return rows[0] || null;
    },

    async findPaymentsHistory(socioId) {
        const [pagos] = await pool.query(
            `SELECT p.id, p.monto, p.fecha_pago, p.metodo_pago,
                    COALESCE(pm.nombre, 'Pago de Membresía') AS concepto
             FROM pagos p
             LEFT JOIN membresias m ON p.membresia_id = m.id
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE p.usuario_id = ?
             ORDER BY p.fecha_pago DESC
             LIMIT 20`,
            [socioId]
        );

        const [compras] = await pool.query(
            `SELECT v.id, v.total AS monto, v.fecha_venta AS fecha_pago, v.metodo_pago,
                    'Compra en Tienda / POS' AS concepto
             FROM ventas v
             WHERE v.cliente_id = ?
             ORDER BY v.fecha_venta DESC
             LIMIT 20`,
            [socioId]
        );

        return { pagos, compras };
    },

    async findGroupClassesForDate(socioId, fechaClase) {
        const [rows] = await pool.query(
            `SELECT c.id, c.nombre, c.instructor, c.dia_semana, c.hora_inicio, c.hora_fin,
                    c.sala, c.cupo_maximo, c.nivel, c.categoria,
                    (
                        SELECT COUNT(*)
                        FROM reservas_clases rc
                        WHERE rc.clase_id = c.id
                          AND rc.fecha_clase = ?
                          AND rc.estado IN ('confirmada', 'asistio')
                    ) AS inscritos,
                    (
                        SELECT rc2.id
                        FROM reservas_clases rc2
                        WHERE rc2.clase_id = c.id
                          AND rc2.socio_id = ?
                          AND rc2.fecha_clase = ?
                          AND rc2.estado IN ('confirmada', 'asistio')
                        LIMIT 1
                    ) AS mi_reserva_id
             FROM clases_grupales c
             WHERE c.activo = 1
             ORDER BY c.hora_inicio ASC`,
            [fechaClase, socioId, fechaClase]
        );
        return rows;
    },

    async findUpcomingReservation(socioId) {
        const [rows] = await pool.query(
            `SELECT rc.id, rc.fecha_clase, rc.estado,
                    c.id AS clase_id, c.nombre, c.instructor, c.hora_inicio, c.hora_fin, c.sala
             FROM reservas_clases rc
             INNER JOIN clases_grupales c ON rc.clase_id = c.id
             WHERE rc.socio_id = ?
               AND rc.estado = 'confirmada'
               AND rc.fecha_clase >= CURDATE()
             ORDER BY rc.fecha_clase ASC, c.hora_inicio ASC
             LIMIT 1`,
            [socioId]
        );
        return rows[0] || null;
    },

    async findClassById(claseId) {
        const [rows] = await pool.query(
            'SELECT * FROM clases_grupales WHERE id = ? AND activo = 1 LIMIT 1',
            [claseId]
        );
        return rows[0] || null;
    },

    async createOrReactivateReservation({ claseId, socioId, fechaClase }) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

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

            const [[classRow]] = await conn.query(
                'SELECT cupo_maximo FROM clases_grupales WHERE id = ? AND activo = 1 LIMIT 1',
                [claseId]
            );

            if (!classRow) {
                await conn.rollback();
                return { status: 'CLASS_NOT_FOUND' };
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

    async cancelReservation(reservaId, socioId) {
        const [result] = await pool.query(
            `UPDATE reservas_clases
             SET estado = 'cancelada'
             WHERE id = ? AND socio_id = ? AND estado = 'confirmada'`,
            [reservaId, socioId]
        );
        return result.affectedRows > 0;
    }
};
