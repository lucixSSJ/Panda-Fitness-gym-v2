import pool from '../config/db.js';
import { ROLE_PERMISSIONS } from '../middleware/auth.middleware.js';
import DniService from '../services/DniService.js';
import { hashPassword } from '../utils/password.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

const ROL_MAP = {
    administrador: 1,
    entrenador: 2,
    recepcionista: 3,
    socio: 4
};

export const consultarDni = async (req, res, next) => {
    try {
        const result = await DniService.lookup(req.params.dni);
        return sendSuccess(res, result);
    } catch (error) {
        return next(error);
    }
};

export const getDashboardStats = async (req, res, next) => {
    try {
        const [[pagosRow]] = await pool.query('SELECT COALESCE(SUM(monto), 0) AS totalPagos FROM pagos');
        const [[miembrosRow]] = await pool.query(
            "SELECT COUNT(*) AS totalActivos FROM membresias WHERE estado = 'activo'"
        );
        const [[ventasRow]] = await pool.query('SELECT COALESCE(SUM(total), 0) AS totalVentas FROM ventas');
        const [[staffRow]] = await pool.query(
            'SELECT COUNT(*) AS totalStaff FROM usuarios WHERE rol_id IN (1, 2, 3) AND activo = 1'
        );

        return sendSuccess(res, {
            stats: {
                ingresosMensuales: Number(pagosRow?.totalPagos || 0),
                miembrosActivos: Number(miembrosRow?.totalActivos || 0),
                ventasInventario: Number(ventasRow?.totalVentas || 0),
                totalStaff: Number(staffRow?.totalStaff || 0)
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const getPlanesAdmin = async (req, res, next) => {
    try {
        const [planes] = await pool.query('SELECT * FROM planes_membresia ORDER BY id DESC');
        return sendSuccess(res, { planes });
    } catch (error) {
        return next(error);
    }
};

export const createPlanAdmin = async (req, res, next) => {
    try {
        const { nombre, duracion_dias, precio, descripcion, activo } = req.body;

        const [result] = await pool.query(
            'INSERT INTO planes_membresia (nombre, duracion_dias, precio, descripcion, activo) VALUES (?, ?, ?, ?, ?)',
            [nombre, duracion_dias, precio, descripcion, activo]
        );

        return sendSuccess(
            res,
            {
                mensaje: 'Plan creado exitosamente',
                id: result.insertId
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const updatePlanAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM planes_membresia WHERE id = ?', [id]);
        if (rows.length === 0) {
            throw new AppError('Plan no encontrado.', 404, 'PLAN_NOT_FOUND');
        }

        const existing = rows[0];
        const nombre = req.body.nombre !== undefined ? req.body.nombre : existing.nombre;
        const duracion = req.body.duracion_dias !== undefined ? req.body.duracion_dias : existing.duracion_dias;
        const precio = req.body.precio !== undefined ? req.body.precio : Number(existing.precio);
        const descripcion = req.body.descripcion !== undefined ? req.body.descripcion : existing.descripcion || '';
        const activo = req.body.activo !== undefined ? req.body.activo : existing.activo;

        await pool.query(
            'UPDATE planes_membresia SET nombre = ?, duracion_dias = ?, precio = ?, descripcion = ?, activo = ? WHERE id = ?',
            [nombre, duracion, precio, descripcion, activo, id]
        );

        return sendSuccess(res, { mensaje: 'Plan actualizado exitosamente' });
    } catch (error) {
        return next(error);
    }
};

export const getPersonalAdmin = async (req, res, next) => {
    try {
        const { rol, search } = req.query;
        let query = `
            SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, u.fecha_registro, u.actualizado_en, r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r ON u.rol_id = r.id
            WHERE u.rol_id IN (1, 2, 3)
        `;
        const params = [];

        if (rol && rol !== 'todos') {
            query += ' AND LOWER(r.nombre) = LOWER(?)';
            params.push(rol);
        }

        if (search && String(search).trim() !== '') {
            const term = `%${String(search).trim()}%`;
            query += ' AND (u.nombre LIKE ? OR u.apellido LIKE ? OR u.dni LIKE ? OR u.email LIKE ?)';
            params.push(term, term, term, term);
        }

        query += ' ORDER BY u.id DESC';

        const [usuarios] = await pool.query(query, params);
        const personal = usuarios.map((u) => ({
            ...u,
            permisos: ROLE_PERMISSIONS[u.rol.toLowerCase()] || []
        }));

        return sendSuccess(res, { personal });
    } catch (error) {
        return next(error);
    }
};

export const createPersonalAdmin = async (req, res, next) => {
    try {
        const { dni, nombre, apellido, email, password, password_hash, telefono, rol, rol_id, activo } = req.body;
        const clave = password || password_hash;

        const [existentes] = await pool.query(
            'SELECT id, dni, email FROM usuarios WHERE dni = ? OR email = ? LIMIT 1',
            [dni, email]
        );

        if (existentes.length > 0) {
            const dup = existentes[0];
            if (dup.dni === dni) {
                throw new AppError(`Ya existe un usuario registrado con el DNI ${dni}.`, 409, 'DUPLICATE_DNI');
            }
            throw new AppError(`Ya existe un usuario registrado con el correo ${email}.`, 409, 'DUPLICATE_EMAIL');
        }

        const resolvedRolId = rol_id || ROL_MAP[String(rol || 'recepcionista').toLowerCase()] || 3;
        const passwordEncriptada = hashPassword(clave);

        const [result] = await pool.query(
            `INSERT INTO usuarios (nombre, apellido, dni, email, password_hash, telefono, rol_id, activo)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [nombre, apellido, dni, email, passwordEncriptada, telefono, resolvedRolId, activo]
        );

        const [nuevoRows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, u.fecha_registro, u.actualizado_en, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.id = ?`,
            [result.insertId]
        );

        return sendSuccess(
            res,
            {
                mensaje: 'Usuario registrado exitosamente en la base de datos',
                usuario: nuevoRows[0]
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const updatePersonalAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { dni, nombre, apellido, email, password, password_hash, telefono, rol, rol_id, activo } = req.body;
        const clave = password || password_hash;

        const [existingUser] = await pool.query('SELECT id, rol_id FROM usuarios WHERE id = ? LIMIT 1', [id]);
        if (existingUser.length === 0) {
            throw new AppError('Usuario no encontrado.', 404, 'USER_NOT_FOUND');
        }

        const isSelfOrAdmin =
            Number(id) === Number(req.user.id) || Number(existingUser[0].rol_id) === 1;
        if (activo === 0 && isSelfOrAdmin) {
            throw new AppError(
                'No está permitido desactivar la cuenta de Administrador.',
                403,
                'FORBIDDEN_DEACTIVATE_ADMIN'
            );
        }

        const resolvedRolId = rol_id || ROL_MAP[String(rol || 'recepcionista').toLowerCase()] || 3;

        if (clave && clave !== '') {
            const passwordEncriptada = hashPassword(clave);
            await pool.query(
                `UPDATE usuarios
                 SET nombre = ?, apellido = ?, dni = ?, email = ?, password_hash = ?, telefono = ?, rol_id = ?, activo = ?
                 WHERE id = ?`,
                [nombre, apellido, dni, email, passwordEncriptada, telefono, resolvedRolId, activo, id]
            );
        } else {
            await pool.query(
                `UPDATE usuarios
                 SET nombre = ?, apellido = ?, dni = ?, email = ?, telefono = ?, rol_id = ?, activo = ?
                 WHERE id = ?`,
                [nombre, apellido, dni, email, telefono, resolvedRolId, activo, id]
            );
        }

        const [updatedRows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, u.fecha_registro, u.actualizado_en, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.id = ?`,
            [id]
        );

        return sendSuccess(res, {
            mensaje: 'Personal actualizado exitosamente en la base de datos',
            usuario: updatedRows[0]
        });
    } catch (error) {
        return next(error);
    }
};

export const togglePersonalEstadoAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { activo } = req.body;

        const [rows] = await pool.query(
            'SELECT id, nombre, apellido, rol_id, activo FROM usuarios WHERE id = ? AND rol_id IN (1, 2, 3) LIMIT 1',
            [id]
        );
        if (rows.length === 0) {
            throw new AppError('Usuario de personal no encontrado.', 404, 'USER_NOT_FOUND');
        }

        const targetUser = rows[0];
        const isSelfOrAdmin =
            Number(targetUser.id) === Number(req.user.id) || Number(targetUser.rol_id) === 1;

        if (activo === 0 && isSelfOrAdmin) {
            throw new AppError(
                'No está permitido desactivar la cuenta de Administrador.',
                403,
                'FORBIDDEN_DEACTIVATE_ADMIN'
            );
        }

        await pool.query('UPDATE usuarios SET activo = ? WHERE id = ?', [activo, id]);

        const [updatedRows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, u.fecha_registro, u.actualizado_en, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.id = ?`,
            [id]
        );

        const usuario = updatedRows[0];
        return sendSuccess(res, {
            mensaje:
                activo === 1
                    ? `La cuenta de ${usuario.nombre} ${usuario.apellido} fue activada.`
                    : `La cuenta de ${usuario.nombre} ${usuario.apellido} fue desactivada.`,
            usuario: {
                ...usuario,
                permisos: ROLE_PERMISSIONS[usuario.rol.toLowerCase()] || []
            }
        });
    } catch (error) {
        return next(error);
    }
};

export const getInventarioAdmin = async (req, res, next) => {
    try {
        const [productos] = await pool.query(
            `SELECT p.*, c.nombre AS categoria
             FROM productos p
             LEFT JOIN categorias_productos c ON p.categoria_id = c.id
             ORDER BY p.id DESC`
        );
        return sendSuccess(res, { productos });
    } catch (error) {
        return next(error);
    }
};

export const createProductoAdmin = async (req, res, next) => {
    try {
        const { categoria_id, nombre, precio_venta, stock_actual, activo } = req.body;

        const [result] = await pool.query(
            'INSERT INTO productos (categoria_id, nombre, precio_venta, stock_actual, activo) VALUES (?, ?, ?, ?, ?)',
            [categoria_id, nombre, precio_venta, stock_actual, activo]
        );

        return sendSuccess(
            res,
            {
                mensaje: 'Producto creado exitosamente',
                id: result.insertId
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const updateProductoAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
        if (rows.length === 0) {
            throw new AppError('Producto no encontrado.', 404, 'PRODUCT_NOT_FOUND');
        }

        const existing = rows[0];
        const categoria_id = req.body.categoria_id !== undefined ? req.body.categoria_id : existing.categoria_id;
        const nombre = req.body.nombre !== undefined ? req.body.nombre : existing.nombre;
        const precio_venta = req.body.precio_venta !== undefined ? req.body.precio_venta : Number(existing.precio_venta);
        const stock_actual = req.body.stock_actual !== undefined ? req.body.stock_actual : existing.stock_actual;
        const activo = req.body.activo !== undefined ? req.body.activo : existing.activo;

        await pool.query(
            'UPDATE productos SET categoria_id = ?, nombre = ?, precio_venta = ?, stock_actual = ?, activo = ? WHERE id = ?',
            [categoria_id, nombre, precio_venta, stock_actual, activo, id]
        );

        return sendSuccess(res, { mensaje: 'Producto actualizado exitosamente' });
    } catch (error) {
        return next(error);
    }
};

export const deleteProductoAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [[{ count }]] = await pool.query(
            'SELECT COUNT(*) AS count FROM detalle_ventas WHERE producto_id = ?',
            [id]
        );

        if (count > 0) {
            await pool.query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
            return sendSuccess(res, {
                mensaje: 'El producto tiene ventas registradas, por lo que fue desactivado del catálogo.'
            });
        }

        await pool.query('DELETE FROM productos WHERE id = ?', [id]);
        return sendSuccess(res, { mensaje: 'Producto eliminado exitosamente' });
    } catch (error) {
        return next(error);
    }
};

export const getCategoriasAdmin = async (req, res, next) => {
    try {
        const [categorias] = await pool.query(
            `SELECT c.id, c.nombre, COUNT(p.id) AS total_productos
             FROM categorias_productos c
             LEFT JOIN productos p ON p.categoria_id = c.id
             GROUP BY c.id, c.nombre
             ORDER BY c.nombre ASC`
        );
        return sendSuccess(res, { categorias });
    } catch (error) {
        return next(error);
    }
};

export const createCategoriaAdmin = async (req, res, next) => {
    try {
        const { nombre } = req.body;
        const [existing] = await pool.query(
            'SELECT id FROM categorias_productos WHERE LOWER(nombre) = LOWER(?)',
            [nombre]
        );

        if (existing.length > 0) {
            throw new AppError('Ya existe una categoría con ese nombre.', 409, 'CATEGORY_DUPLICATE');
        }

        const [result] = await pool.query('INSERT INTO categorias_productos (nombre) VALUES (?)', [nombre]);

        return sendSuccess(
            res,
            {
                mensaje: 'Categoría creada exitosamente',
                id: result.insertId
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const updateCategoriaAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { nombre } = req.body;

        const [existing] = await pool.query(
            'SELECT id FROM categorias_productos WHERE LOWER(nombre) = LOWER(?) AND id != ?',
            [nombre, id]
        );

        if (existing.length > 0) {
            throw new AppError('Ya existe otra categoría con ese nombre.', 409, 'CATEGORY_DUPLICATE');
        }

        await pool.query('UPDATE categorias_productos SET nombre = ? WHERE id = ?', [nombre, id]);
        return sendSuccess(res, { mensaje: 'Categoría actualizada exitosamente' });
    } catch (error) {
        return next(error);
    }
};

export const deleteCategoriaAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const [[{ count }]] = await pool.query(
            'SELECT COUNT(*) AS count FROM productos WHERE categoria_id = ?',
            [id]
        );

        if (count > 0) {
            throw new AppError(
                `No se puede eliminar la categoría porque tiene ${count} producto(s) asignado(s).`,
                400,
                'CATEGORY_IN_USE'
            );
        }

        await pool.query('DELETE FROM categorias_productos WHERE id = ?', [id]);
        return sendSuccess(res, { mensaje: 'Categoría eliminada exitosamente' });
    } catch (error) {
        return next(error);
    }
};

export const getSesionesCajaAdmin = async (req, res, next) => {
    try {
        const [sesiones] = await pool.query(
            `SELECT s.*, u.nombre, u.apellido
             FROM sesiones_caja s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             ORDER BY s.fecha_apertura DESC`
        );
        return sendSuccess(res, { sesiones });
    } catch (error) {
        return next(error);
    }
};
