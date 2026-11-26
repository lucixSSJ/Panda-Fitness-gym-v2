import pool from '../config/db.js';

export const accesosRepository = {
    async findSocioAccessProfile({ usuarioId, dni, codigoSocio }) {
        let whereClause = '';
        let param = null;

        if (usuarioId) {
            whereClause = 'u.id = ?';
            param = usuarioId;
        } else if (dni) {
            whereClause = 'u.dni = ?';
            param = dni;
        } else if (codigoSocio) {
            whereClause = 'ps.codigo_socio = ?';
            param = codigoSocio;
        } else {
            return null;
        }

        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.activo,
                    ps.codigo_socio,
                    m.id AS membresia_id, m.fecha_inicio, m.fecha_fin, m.estado AS estado_membresia,
                    pm.id AS plan_id, pm.nombre AS plan_nombre, pm.precio AS plan_precio
             FROM usuarios u
             LEFT JOIN perfil_socios ps ON ps.usuario_id = u.id
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE u.rol_id = 4 AND ${whereClause}
             LIMIT 1`,
            [param]
        );

        return rows[0] || null;
    },

    async findActiveCheckInToday(usuarioId) {
        const [rows] = await pool.query(
            `SELECT id, usuario_id, hora_entrada, hora_salida
             FROM asistencias
             WHERE usuario_id = ?
               AND hora_salida IS NULL
               AND DATE(hora_entrada) = CURDATE()
             ORDER BY hora_entrada DESC
             LIMIT 1`,
            [usuarioId]
        );
        return rows[0] || null;
    },

    async createCheckIn(usuarioId) {
        const [result] = await pool.query(
            'INSERT INTO asistencias (usuario_id, hora_entrada) VALUES (?, NOW())',
            [usuarioId]
        );
        const [rows] = await pool.query(
            'SELECT id, usuario_id, hora_entrada, hora_salida FROM asistencias WHERE id = ? LIMIT 1',
            [result.insertId]
        );
        return rows[0] || { id: result.insertId, usuario_id: usuarioId, hora_entrada: new Date(), hora_salida: null };
    },

    async closeCheckInById(asistenciaId) {
        const [result] = await pool.query(
            `UPDATE asistencias
             SET hora_salida = NOW()
             WHERE id = ? AND hora_salida IS NULL`,
            [asistenciaId]
        );
        if (result.affectedRows === 0) return null;

        const [rows] = await pool.query(
            `SELECT a.id, a.usuario_id, a.hora_entrada, a.hora_salida,
                    u.nombre, u.apellido, u.dni
             FROM asistencias a
             INNER JOIN usuarios u ON u.id = a.usuario_id
             WHERE a.id = ?
             LIMIT 1`,
            [asistenciaId]
        );
        return rows[0] || { id: asistenciaId };
    },

    async getResumenMetrics() {
        const [[ingresosHoyRow]] = await pool.query(
            'SELECT COUNT(*) AS totalHoy FROM asistencias WHERE DATE(hora_entrada) = CURDATE()'
        );
        const [[aforoRow]] = await pool.query(
            'SELECT COUNT(*) AS enSala FROM asistencias WHERE hora_salida IS NULL AND DATE(hora_entrada) = CURDATE()'
        );
        const [[capRow]] = await pool.query(
            "SELECT valor FROM configuracion WHERE clave = 'max_capacidad' LIMIT 1"
        );
        const [[ventasHoyRow]] = await pool.query(
            'SELECT COALESCE(SUM(total), 0) AS totalVentasHoy FROM ventas WHERE DATE(fecha_venta) = CURDATE()'
        );
        const [[pagosHoyRow]] = await pool.query(
            'SELECT COALESCE(SUM(monto), 0) AS totalPagosHoy FROM pagos WHERE DATE(fecha_pago) = CURDATE()'
        );
        const [[vencidosRow]] = await pool.query(
            `SELECT COUNT(*) AS totalVencidos
             FROM usuarios u
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             WHERE u.rol_id = 4
               AND (
                   u.activo = 0
                   OR m.id IS NULL
                   OR m.estado <> 'activo'
                   OR m.fecha_fin < CURDATE()
               )`
        );

        return {
            ingresosHoy: Number(ingresosHoyRow?.totalHoy || 0),
            aforoActual: Number(aforoRow?.enSala || 0),
            maxCapacidad: Number(capRow?.valor || 50),
            sociosVencidos: Number(vencidosRow?.totalVencidos || 0),
            ventaMostradorTurno:
                Number(ventasHoyRow?.totalVentasHoy || 0) + Number(pagosHoyRow?.totalPagosHoy || 0)
        };
    },

    async findEnSalaHoy() {
        const [rows] = await pool.query(
            `SELECT a.id, a.usuario_id, a.hora_entrada,
                    u.nombre, u.apellido, u.dni,
                    ps.codigo_socio,
                    COALESCE(pm.nombre, 'Sin plan') AS plan_nombre
             FROM asistencias a
             INNER JOIN usuarios u ON a.usuario_id = u.id
             LEFT JOIN perfil_socios ps ON ps.usuario_id = u.id
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE a.hora_salida IS NULL
               AND DATE(a.hora_entrada) = CURDATE()
             ORDER BY a.hora_entrada DESC`
        );
        return rows;
    },

    async findMovimientosHoy(limit = 20) {
        const [rows] = await pool.query(
            `SELECT a.id, a.usuario_id, a.hora_entrada, a.hora_salida,
                    u.nombre, u.apellido, u.dni,
                    ps.codigo_socio,
                    COALESCE(pm.nombre, 'Sin plan') AS plan_nombre,
                    COALESCE(m.estado, 'expirado') AS membresia_estado
             FROM asistencias a
             INNER JOIN usuarios u ON a.usuario_id = u.id
             LEFT JOIN perfil_socios ps ON ps.usuario_id = u.id
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE DATE(a.hora_entrada) = CURDATE()
             ORDER BY COALESCE(a.hora_salida, a.hora_entrada) DESC
             LIMIT ?`,
            [limit]
        );
        return rows;
    }
};
