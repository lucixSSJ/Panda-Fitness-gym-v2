import pool from '../config/db.js';
import { ROLE_PERMISSIONS } from '../middleware/auth.middleware.js';
import DniService from '../services/DniService.js';
import { hashPassword } from '../utils/password.js';

export const consultarDni = async (req, res) => {
    try {
        const { dni } = req.params;

        if (!dni || !/^\d{8}$/.test(dni.trim())) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El DNI debe tener exactamente 8 dígitos numéricos.'
            });
        }

        const result = await DniService.lookup(dni.trim());

        let parsed = {};
        try {
            parsed = JSON.parse(result.text);
        } catch {
            parsed = { message: result.text };
        }

        if (!result.ok) {
            return res.status(result.status || 400).json({
                ok: false,
                mensaje: parsed.message || parsed.mensaje || 'No se encontraron datos para el DNI ingresado.',
                raw: parsed
            });
        }

        const data = parsed.data || parsed;
        const nombres =
            data.first_name ||
            data.nombres ||
            data.nombre ||
            '';

        const apellidoPaterno =
            data.first_last_name ||
            data.apellido_paterno ||
            data.apellidoPaterno ||
            '';

        const apellidoMaterno =
            data.second_last_name ||
            data.apellido_materno ||
            data.apellidoMaterno ||
            '';

        const apellidos =
            `${apellidoPaterno} ${apellidoMaterno}`.trim() ||
            data.apellidos ||
            data.last_name ||
            '';

        return res.json({
            ok: true,
            dni: dni.trim(),
            nombres: nombres.trim(),
            apellidos: apellidos.trim(),
            data
        });
    } catch (error) {
        console.error('Error al consultar DNI en Decolecta:', error.message);
        return res.status(500).json({
            ok: false,
            mensaje: error.message || 'Error al consultar el DNI con el servicio RENIEC.'
        });
    }
};

export const getDashboardStats = async (req, res) => {
    try {
        const [[pagosRow]] = await pool.query(
            'SELECT COALESCE(SUM(monto), 0) AS totalPagos FROM pagos'
        );
        const [[miembrosRow]] = await pool.query(
            "SELECT COUNT(*) AS totalActivos FROM membresias WHERE estado = 'activo'"
        );
        const [[ventasRow]] = await pool.query(
            'SELECT COALESCE(SUM(total), 0) AS totalVentas FROM ventas'
        );
        const [[staffRow]] = await pool.query(
            'SELECT COUNT(*) AS totalStaff FROM usuarios WHERE rol_id IN (1, 2, 3) AND activo = 1'
        );

        res.json({
            ok: true,
            stats: {
                ingresosMensuales: Number(pagosRow?.totalPagos || 0),
                miembrosActivos: Number(miembrosRow?.totalActivos || 0),
                ventasInventario: Number(ventasRow?.totalVentas || 0),
                totalStaff: Number(staffRow?.totalStaff || 0)
            }
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener métricas del dashboard',
            error: error.message
        });
    }
};

export const getPlanesAdmin = async (req, res) => {
    try {
        const [planes] = await pool.query('SELECT * FROM planes_membresia ORDER BY id DESC');
        res.json({ ok: true, planes });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener planes',
            error: error.message
        });
    }
};

export const createPlanAdmin = async (req, res) => {
    try {
        const { nombre, duracion_dias, precio, descripcion, activo } = req.body;
        if (!nombre || !nombre.trim()) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El nombre del plan es requerido.'
            });
        }

        const isActivo = activo === false || activo === 0 || activo === '0' || activo === 'Inactivo' ? 0 : 1;
        const duracion = parseInt(duracion_dias, 10);
        const precioNum = parseFloat(precio);

        if (isNaN(duracion) || duracion <= 0) {
            return res.status(400).json({
                ok: false,
                mensaje: 'La duración debe ser un número entero mayor a 0 días.'
            });
        }

        if (isNaN(precioNum) || precioNum < 0) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El precio debe ser un número válido mayor o igual a 0.'
            });
        }

        const [result] = await pool.query(
            'INSERT INTO planes_membresia (nombre, duracion_dias, precio, descripcion, activo) VALUES (?, ?, ?, ?, ?)',
            [nombre.trim(), duracion, precioNum, descripcion ? descripcion.trim() : '', isActivo]
        );
        res.status(201).json({
            ok: true,
            mensaje: 'Plan creado exitosamente',
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al crear el plan',
            error: error.message
        });
    }
};

export const updatePlanAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM planes_membresia WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({
                ok: false,
                mensaje: 'Plan no encontrado'
            });
        }

        const existing = rows[0];
        const nombre = req.body.nombre !== undefined ? req.body.nombre.trim() : existing.nombre;
        const duracion = req.body.duracion_dias !== undefined ? parseInt(req.body.duracion_dias, 10) : existing.duracion_dias;
        const precio = req.body.precio !== undefined ? parseFloat(req.body.precio) : Number(existing.precio);
        const descripcion = req.body.descripcion !== undefined ? (req.body.descripcion || '').trim() : (existing.descripcion || '');
        
        let activo = existing.activo;
        if (req.body.activo !== undefined) {
            activo = (req.body.activo === false || req.body.activo === 0 || req.body.activo === '0' || req.body.activo === 'Inactivo') ? 0 : 1;
        }

        if (!nombre) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El nombre del plan no puede estar vacío.'
            });
        }

        if (isNaN(duracion) || duracion <= 0) {
            return res.status(400).json({
                ok: false,
                mensaje: 'La duración debe ser un número entero mayor a 0 días.'
            });
        }

        if (isNaN(precio) || precio < 0) {
            return res.status(400).json({
                ok: false,
                mensaje: 'El precio debe ser un número válido mayor o igual a 0.'
            });
        }

        await pool.query(
            'UPDATE planes_membresia SET nombre = ?, duracion_dias = ?, precio = ?, descripcion = ?, activo = ? WHERE id = ?',
            [nombre, duracion, precio, descripcion, activo, id]
        );
        res.json({
            ok: true,
            mensaje: 'Plan actualizado exitosamente'
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al actualizar el plan',
            error: error.message
        });
    }
};

export const getPersonalAdmin = async (req, res) => {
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

        if (search && search.trim() !== '') {
            const term = `%${search.trim()}%`;
            query += ' AND (u.nombre LIKE ? OR u.apellido LIKE ? OR u.dni LIKE ? OR u.email LIKE ?)';
            params.push(term, term, term, term);
        }

        query += ' ORDER BY u.id DESC';

        const [usuarios] = await pool.query(query, params);

        const personal = usuarios.map((u) => ({
            ...u,
            permisos: ROLE_PERMISSIONS[u.rol.toLowerCase()] || []
        }));

        res.json({ ok: true, personal });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener personal de la base de datos',
            error: error.message
        });
    }
};

export const createPersonalAdmin = async (req, res) => {
    try {
        const { dni, nombre, apellido, email, password, password_hash, telefono, rol, rol_id, activo } = req.body;
        const clave = password || password_hash;

        if (!dni || !nombre || !apellido || !email || !clave) {
            return res.status(400).json({
                ok: false,
                mensaje: 'Los campos DNI, nombres, apellidos, email y contraseña son obligatorios.'
            });
        }

        // Verificar si ya existe el DNI o el email
        const [existentes] = await pool.query(
            'SELECT id, dni, email FROM usuarios WHERE dni = ? OR email = ? LIMIT 1',
            [dni.trim(), email.trim()]
        );

        if (existentes.length > 0) {
            const dup = existentes[0];
            if (dup.dni === dni.trim()) {
                return res.status(409).json({
                    ok: false,
                    mensaje: `Ya existe un usuario registrado con el DNI ${dni.trim()}.`
                });
            }
            return res.status(409).json({
                ok: false,
                mensaje: `Ya existe un usuario registrado con el correo ${email.trim()}.`
            });
        }

        // Mapear rol a rol_id de la tabla roles (1: administrador, 2: entrenador, 3: recepcionista)
        const rolMap = {
            administrador: 1,
            entrenador: 2,
            recepcionista: 3,
            socio: 4
        };
        const resolvedRolId = rol_id
            ? Number(rol_id)
            : rolMap[String(rol || 'recepcionista').toLowerCase()] || 3;

        const passwordEncriptada = hashPassword(clave.trim());

        const [result] = await pool.query(
            `INSERT INTO usuarios (nombre, apellido, dni, email, password_hash, telefono, rol_id, activo)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                nombre.trim(),
                apellido.trim(),
                dni.trim(),
                email.trim(),
                passwordEncriptada,
                telefono ? telefono.trim() : null,
                resolvedRolId,
                activo === false ? 0 : 1
            ]
        );

        const [nuevoRows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, u.fecha_registro, u.actualizado_en, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.id = ?`,
            [result.insertId]
        );

        res.status(201).json({
            ok: true,
            mensaje: 'Usuario registrado exitosamente en la base de datos',
            usuario: nuevoRows[0]
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al registrar personal en la base de datos',
            error: error.message
        });
    }
};

export const updatePersonalAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { dni, nombre, apellido, email, password, password_hash, telefono, rol, rol_id, activo } = req.body;
        const clave = password || password_hash;

        const rolMap = {
            administrador: 1,
            entrenador: 2,
            recepcionista: 3,
            socio: 4
        };
        const resolvedRolId = rol_id
            ? Number(rol_id)
            : rolMap[String(rol || 'recepcionista').toLowerCase()] || 3;

        if (clave && clave.trim() !== '') {
            const passwordEncriptada = hashPassword(clave.trim());
            await pool.query(
                `UPDATE usuarios
                 SET nombre = ?, apellido = ?, dni = ?, email = ?, password_hash = ?, telefono = ?, rol_id = ?, activo = ?
                 WHERE id = ?`,
                [
                    nombre.trim(),
                    apellido.trim(),
                    dni.trim(),
                    email.trim(),
                    passwordEncriptada,
                    telefono ? telefono.trim() : null,
                    resolvedRolId,
                    activo === false ? 0 : 1,
                    id
                ]
            );
        } else {
            await pool.query(
                `UPDATE usuarios
                 SET nombre = ?, apellido = ?, dni = ?, email = ?, telefono = ?, rol_id = ?, activo = ?
                 WHERE id = ?`,
                [
                    nombre.trim(),
                    apellido.trim(),
                    dni.trim(),
                    email.trim(),
                    telefono ? telefono.trim() : null,
                    resolvedRolId,
                    activo === false ? 0 : 1,
                    id
                ]
            );
        }

        const [updatedRows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.rol_id, u.activo, u.fecha_registro, u.actualizado_en, r.nombre AS rol
             FROM usuarios u
             INNER JOIN roles r ON u.rol_id = r.id
             WHERE u.id = ?`,
            [id]
        );

        res.json({
            ok: true,
            mensaje: 'Personal actualizado exitosamente en la base de datos',
            usuario: updatedRows[0]
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al actualizar personal en la base de datos',
            error: error.message
        });
    }
};

export const getInventarioAdmin = async (req, res) => {
    try {
        const [productos] = await pool.query(
            `SELECT p.*, c.nombre AS categoria
             FROM productos p
             LEFT JOIN categorias_productos c ON p.categoria_id = c.id
             ORDER BY p.id DESC`
        );
        res.json({ ok: true, productos });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener inventario',
            error: error.message
        });
    }
};

export const createProductoAdmin = async (req, res) => {
    try {
        const { categoria_id, nombre, precio_venta, stock_actual, activo } = req.body;
        if (!nombre || !nombre.trim()) {
            return res.status(400).json({ ok: false, mensaje: 'El nombre del producto es requerido.' });
        }
        if (!categoria_id) {
            return res.status(400).json({ ok: false, mensaje: 'Debes seleccionar una categoría.' });
        }
        const precio = parseFloat(precio_venta);
        if (isNaN(precio) || precio < 0) {
            return res.status(400).json({ ok: false, mensaje: 'El precio debe ser un número válido mayor o igual a 0.' });
        }
        const stock = parseInt(stock_actual, 10);
        const isActivo = activo === false || activo === 0 || activo === '0' || activo === 'Inactivo' ? 0 : 1;

        const [result] = await pool.query(
            'INSERT INTO productos (categoria_id, nombre, precio_venta, stock_actual, activo) VALUES (?, ?, ?, ?, ?)',
            [categoria_id, nombre.trim(), precio, isNaN(stock) ? 0 : stock, isActivo]
        );
        res.status(201).json({
            ok: true,
            mensaje: 'Producto creado exitosamente',
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al crear producto', error: error.message });
    }
};

export const updateProductoAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM productos WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
        }
        const existing = rows[0];
        const categoria_id = req.body.categoria_id !== undefined ? req.body.categoria_id : existing.categoria_id;
        const nombre = req.body.nombre !== undefined ? req.body.nombre.trim() : existing.nombre;
        const precio_venta = req.body.precio_venta !== undefined ? parseFloat(req.body.precio_venta) : Number(existing.precio_venta);
        const stock_actual = req.body.stock_actual !== undefined ? parseInt(req.body.stock_actual, 10) : existing.stock_actual;
        let activo = existing.activo;
        if (req.body.activo !== undefined) {
            activo = req.body.activo === false || req.body.activo === 0 || req.body.activo === '0' || req.body.activo === 'Inactivo' ? 0 : 1;
        }

        if (!nombre) {
            return res.status(400).json({ ok: false, mensaje: 'El nombre del producto no puede estar vacío.' });
        }
        if (isNaN(precio_venta) || precio_venta < 0) {
            return res.status(400).json({ ok: false, mensaje: 'El precio debe ser un número válido.' });
        }
        if (isNaN(stock_actual) || stock_actual < 0) {
            return res.status(400).json({ ok: false, mensaje: 'El stock no puede ser negativo.' });
        }

        await pool.query(
            'UPDATE productos SET categoria_id = ?, nombre = ?, precio_venta = ?, stock_actual = ?, activo = ? WHERE id = ?',
            [categoria_id, nombre, precio_venta, stock_actual, activo, id]
        );
        res.json({ ok: true, mensaje: 'Producto actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al actualizar producto', error: error.message });
    }
};

export const deleteProductoAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM detalle_ventas WHERE producto_id = ?', [id]);
        if (count > 0) {
            await pool.query('UPDATE productos SET activo = 0 WHERE id = ?', [id]);
            return res.json({
                ok: true,
                mensaje: 'El producto tiene ventas registradas, por lo que fue desactivado del catálogo.'
            });
        }
        await pool.query('DELETE FROM productos WHERE id = ?', [id]);
        res.json({ ok: true, mensaje: 'Producto eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar producto', error: error.message });
    }
};

export const getCategoriasAdmin = async (req, res) => {
    try {
        const [categorias] = await pool.query(
            `SELECT c.id, c.nombre, COUNT(p.id) AS total_productos
             FROM categorias_productos c
             LEFT JOIN productos p ON p.categoria_id = c.id
             GROUP BY c.id, c.nombre
             ORDER BY c.nombre ASC`
        );
        res.json({ ok: true, categorias });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener categorías',
            error: error.message
        });
    }
};

export const createCategoriaAdmin = async (req, res) => {
    try {
        const { nombre } = req.body;
        if (!nombre || !nombre.trim()) {
            return res.status(400).json({ ok: false, mensaje: 'El nombre de la categoría es requerido.' });
        }
        const [existing] = await pool.query('SELECT id FROM categorias_productos WHERE LOWER(nombre) = LOWER(?)', [nombre.trim()]);
        if (existing.length > 0) {
            return res.status(400).json({ ok: false, mensaje: 'Ya existe una categoría con ese nombre.' });
        }
        const [result] = await pool.query(
            'INSERT INTO categorias_productos (nombre) VALUES (?)',
            [nombre.trim()]
        );
        res.status(201).json({
            ok: true,
            mensaje: 'Categoría creada exitosamente',
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al crear la categoría', error: error.message });
    }
};

export const updateCategoriaAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre } = req.body;
        if (!nombre || !nombre.trim()) {
            return res.status(400).json({ ok: false, mensaje: 'El nombre de la categoría no puede estar vacío.' });
        }
        const [existing] = await pool.query('SELECT id FROM categorias_productos WHERE LOWER(nombre) = LOWER(?) AND id != ?', [nombre.trim(), id]);
        if (existing.length > 0) {
            return res.status(400).json({ ok: false, mensaje: 'Ya existe otra categoría con ese nombre.' });
        }
        await pool.query('UPDATE categorias_productos SET nombre = ? WHERE id = ?', [nombre.trim(), id]);
        res.json({ ok: true, mensaje: 'Categoría actualizada exitosamente' });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al actualizar la categoría', error: error.message });
    }
};

export const deleteCategoriaAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM productos WHERE categoria_id = ?', [id]);
        if (count > 0) {
            return res.status(400).json({
                ok: false,
                mensaje: `No se puede eliminar la categoría porque tiene ${count} producto(s) asignado(s).`
            });
        }
        await pool.query('DELETE FROM categorias_productos WHERE id = ?', [id]);
        res.json({ ok: true, mensaje: 'Categoría eliminada exitosamente' });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: 'Error al eliminar la categoría', error: error.message });
    }
};

export const getSesionesCajaAdmin = async (req, res) => {
    try {
        const [sesiones] = await pool.query(
            `SELECT s.*, u.nombre, u.apellido
             FROM sesiones_caja s
             INNER JOIN usuarios u ON s.usuario_id = u.id
             ORDER BY s.fecha_apertura DESC`
        );
        res.json({ ok: true, sesiones });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener cierres de caja',
            error: error.message
        });
    }
};
