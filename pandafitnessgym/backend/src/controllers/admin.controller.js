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
        const [result] = await pool.query(
            'INSERT INTO planes_membresia (nombre, duracion_dias, precio, descripcion, activo) VALUES (?, ?, ?, ?, ?)',
            [nombre, Number(duracion_dias) || 30, Number(precio) || 0, descripcion || '', activo === false ? 0 : 1]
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
        const { nombre, duracion_dias, precio, descripcion, activo } = req.body;
        await pool.query(
            'UPDATE planes_membresia SET nombre = ?, duracion_dias = ?, precio = ?, descripcion = ?, activo = ? WHERE id = ?',
            [nombre, Number(duracion_dias) || 30, Number(precio) || 0, descripcion || '', activo ? 1 : 0, id]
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
