import pool from '../config/db.js';

export const ventasRepository = {
    async findVentas({ desde, hasta, metodoPago, vendedorId } = {}) {
        const conditions = [];
        const params = [];

        if (desde) {
            conditions.push('DATE(v.fecha_venta) >= ?');
            params.push(desde);
        }

        if (hasta) {
            conditions.push('DATE(v.fecha_venta) <= ?');
            params.push(hasta);
        }

        if (metodoPago && metodoPago !== 'todos') {
            conditions.push('LOWER(v.metodo_pago) = LOWER(?)');
            params.push(metodoPago);
        }

        if (vendedorId) {
            conditions.push('v.vendedor_id = ?');
            params.push(vendedorId);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const [rows] = await pool.query(
            `SELECT v.id, v.cliente_id, v.vendedor_id, v.sesion_caja_id, v.total,
                    v.metodo_pago, v.fecha_venta,
                    vend.nombre AS vendedor_nombre, vend.apellido AS vendedor_apellido,
                    cli.nombre AS cliente_nombre, cli.apellido AS cliente_apellido, cli.dni AS cliente_dni
             FROM ventas v
             INNER JOIN usuarios vend ON v.vendedor_id = vend.id
             LEFT JOIN usuarios cli ON v.cliente_id = cli.id
             ${whereClause}
             ORDER BY v.fecha_venta DESC, v.id DESC
             LIMIT 250`,
            params
        );

        return rows;
    },

    async findDetallesByVentaIds(ventaIds) {
        if (!Array.isArray(ventaIds) || ventaIds.length === 0) {
            return [];
        }

        const [rows] = await pool.query(
            `SELECT dv.id, dv.venta_id, dv.producto_id, dv.cantidad, dv.precio_unitario, dv.subtotal,
                    p.nombre AS producto_nombre, p.imagen_url AS producto_imagen_url
             FROM detalle_ventas dv
             LEFT JOIN productos p ON dv.producto_id = p.id
             WHERE dv.venta_id IN (?)
             ORDER BY dv.id ASC`,
            [ventaIds]
        );

        return rows;
    },

    async findVendedores() {
        const [rows] = await pool.query(
            `SELECT DISTINCT u.id, u.nombre, u.apellido, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.rol_id IN (1, 3)
                OR u.id IN (SELECT DISTINCT vendedor_id FROM ventas)
             ORDER BY u.nombre ASC, u.apellido ASC`
        );
        return rows.map((u) => ({
            id: u.id,
            nombre: `${u.nombre} ${u.apellido}`.trim(),
            rol: u.rol
        }));
    }
};
