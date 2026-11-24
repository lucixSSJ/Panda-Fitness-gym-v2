import pool from '../config/db.js';

export const productoRepository = {
    async findAllWithCategory() {
        const [rows] = await pool.query(
            `SELECT p.id, p.categoria_id, p.nombre, p.imagen_url, p.imagen_public_id,
                    p.precio_venta, p.stock_actual, p.activo, c.nombre AS categoria
             FROM productos p
             LEFT JOIN categorias_productos c ON p.categoria_id = c.id
             ORDER BY p.id DESC`
        );
        return rows;
    },

    async findById(id) {
        const [rows] = await pool.query(
            `SELECT p.id, p.categoria_id, p.nombre, p.imagen_url, p.imagen_public_id,
                    p.precio_venta, p.stock_actual, p.activo, c.nombre AS categoria
             FROM productos p
             LEFT JOIN categorias_productos c ON p.categoria_id = c.id
             WHERE p.id = ?
             LIMIT 1`,
            [id]
        );
        return rows[0] || null;
    },

    async create({ categoria_id, nombre, imagen_url, imagen_public_id, precio_venta, stock_actual, activo }) {
        const [result] = await pool.query(
            `INSERT INTO productos (categoria_id, nombre, imagen_url, imagen_public_id, precio_venta, stock_actual, activo)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                categoria_id,
                nombre,
                imagen_url || null,
                imagen_public_id || null,
                precio_venta,
                stock_actual,
                activo
            ]
        );
        return result.insertId;
    },

    async update(id, { categoria_id, nombre, imagen_url, imagen_public_id, precio_venta, stock_actual, activo }) {
        await pool.query(
            `UPDATE productos
             SET categoria_id = ?, nombre = ?, imagen_url = ?, imagen_public_id = ?,
                 precio_venta = ?, stock_actual = ?, activo = ?
             WHERE id = ?`,
            [
                categoria_id,
                nombre,
                imagen_url || null,
                imagen_public_id || null,
                precio_venta,
                stock_actual,
                activo,
                id
            ]
        );
    },

    async countSalesDetails(id) {
        const [[{ count }]] = await pool.query(
            'SELECT COUNT(*) AS count FROM detalle_ventas WHERE producto_id = ?',
            [id]
        );
        return Number(count || 0);
    },

    async deactivate(id) {
        await pool.query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
    },

    async remove(id) {
        await pool.query('DELETE FROM productos WHERE id = ?', [id]);
    }
};
