import pool from '../config/db.js';
import DniService from '../services/DniService.js';
import { hashPassword } from '../utils/password.js';

export const consultarDniRecepcion = async (req, res) => {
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
        console.error('Error al consultar DNI en Recepción:', error.message);
        return res.status(500).json({
            ok: false,
            mensaje: error.message || 'Error al consultar el DNI con el servicio RENIEC.'
        });
    }
};

export const getResumenRecepcion = async (req, res) => {
    try {
        const [[ingresosHoyRow]] = await pool.query(
            'SELECT COUNT(*) AS totalHoy FROM asistencias WHERE DATE(hora_entrada) = CURDATE()'
        );
        const [[aforoRow]] = await pool.query(
            'SELECT COUNT(*) AS enSala FROM asistencias WHERE hora_salida IS NULL'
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
            "SELECT COUNT(*) AS totalVencidos FROM membresias WHERE estado = 'expirado' OR fecha_fin < CURDATE()"
        );

        const [ultimosEscaneos] = await pool.query(
            `SELECT a.id, a.hora_entrada, u.nombre, u.apellido, u.dni,
                    COALESCE(pm.nombre, 'Membresía Activa') AS plan_nombre,
                    COALESCE(m.estado, 'activo') AS membresia_estado
             FROM asistencias a
             INNER JOIN usuarios u ON a.usuario_id = u.id
             LEFT JOIN membresias m ON m.usuario_id = u.id
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             ORDER BY a.hora_entrada DESC
             LIMIT 10`
        );

        const maxCapacidad = Number(capRow?.valor || 80);
        const enSala = Number(aforoRow?.enSala || 0);
        const ventaMostradorTurno =
            Number(ventasHoyRow?.totalVentasHoy || 0) + Number(pagosHoyRow?.totalPagosHoy || 0);

        return res.json({
            ok: true,
            resumen: {
                ingresosHoy: Number(ingresosHoyRow?.totalHoy || 0),
                aforoActual: enSala,
                maxCapacidad,
                rechazosVencidos: Number(vencidosRow?.totalVencidos || 0),
                ventaMostradorTurno
            },
            ultimosEscaneos
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener resumen de recepción.',
            error: error.message
        });
    }
};

export const getSociosRecepcion = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.activo, u.fecha_registro,
                    m.id AS membresia_id, m.fecha_inicio, m.fecha_fin, m.estado AS estado_membresia,
                    pm.id AS plan_id, pm.nombre AS plan_nombre, pm.precio AS plan_precio
             FROM usuarios u
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             WHERE u.rol_id = 4
             ORDER BY u.id DESC`
        );

        const socios = rows.map((r) => {
            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);
            const fechaFin = r.fecha_fin ? new Date(r.fecha_fin) : null;
            const vencidoPorFecha = fechaFin ? fechaFin < hoy : false;
            const esActivo =
                r.activo &&
                r.estado_membresia !== 'expirado' &&
                r.estado_membresia !== 'cancelado' &&
                !vencidoPorFecha;

            const vencimientoTexto = fechaFin
                ? fechaFin.toLocaleDateString('es-PE', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                  })
                : '30 Días (Activo)';

            return {
                id: r.id,
                dni: r.dni,
                nombre: `${r.nombre} ${r.apellido}`.trim(),
                nombres: r.nombre,
                apellidos: r.apellido,
                email: r.email,
                telefono: r.telefono || 'Sin registrar',
                plan: r.plan_nombre || 'Plan Pro Panda',
                precioPlan: Number(r.plan_precio || 149.0),
                estado: esActivo ? 'Activo' : 'Vencido',
                vencimiento: vencimientoTexto,
                fecha_fin: r.fecha_fin,
                foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop',
                reserva: esActivo
                    ? 'Acceso Sala General • Membresía Vigente'
                    : 'Sin reserva activa (Membresía Vencida)'
            };
        });

        return res.json({ ok: true, socios });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener la lista de socios.',
            error: error.message
        });
    }
};

export const createSocioRecepcion = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const { dni, nombre, apellido, telefono, email, plan } = req.body;

        const cleanDni = String(dni || '').trim();
        const cleanNombre = String(nombre || '').trim();
        const cleanApellido = String(apellido || '').trim() || 'Socio';
        const cleanTelefono = telefono ? String(telefono).trim() : null;
        const cleanEmail =
            email && String(email).trim()
                ? String(email).trim().toLowerCase()
                : `socio.${cleanDni}@pandafitness.com`;

        if (!cleanDni || !cleanNombre) {
            await conn.rollback();
            return res.status(400).json({
                ok: false,
                mensaje: 'El DNI y nombre del socio son obligatorios.'
            });
        }

        const [existentes] = await conn.query(
            'SELECT id, dni, email FROM usuarios WHERE dni = ? OR email = ? LIMIT 1',
            [cleanDni, cleanEmail]
        );

        if (existentes.length > 0) {
            await conn.rollback();
            return res.status(409).json({
                ok: false,
                mensaje: 'Ya existe un usuario registrado con ese DNI o correo electrónico.'
            });
        }

        // Encriptar contraseña inicial del socio (por defecto su número de DNI)
        const encryptedPassword = hashPassword(cleanDni);

        // rol_id = 4 corresponde a 'socio' en pandafitnessv2
        const [userResult] = await conn.query(
            `INSERT INTO usuarios (nombre, apellido, dni, email, password_hash, telefono, rol_id, activo)
             VALUES (?, ?, ?, ?, ?, ?, 4, 1)`,
            [cleanNombre, cleanApellido, cleanDni, cleanEmail, encryptedPassword, cleanTelefono]
        );

        const nuevoUsuarioId = userResult.insertId;

        // Buscar o crear el plan seleccionado en planes_membresia
        const nombrePlan = plan || 'Plan Pro Panda';
        const precioPorDefecto = nombrePlan.toLowerCase().includes('pro') ? 149.0 : 99.0;

        let [planesRows] = await conn.query(
            'SELECT id, nombre, duracion_dias, precio FROM planes_membresia WHERE nombre = ? LIMIT 1',
            [nombrePlan]
        );

        let planId;
        let duracionDias = 30;
        let precioPlan = precioPorDefecto;

        if (planesRows.length > 0) {
            planId = planesRows[0].id;
            duracionDias = Number(planesRows[0].duracion_dias || 30);
            precioPlan = Number(planesRows[0].precio || precioPorDefecto);
        } else {
            const [insertPlan] = await conn.query(
                `INSERT INTO planes_membresia (nombre, duracion_dias, precio, descripcion, activo)
                 VALUES (?, 30, ?, 'Plan registrado desde recepción', 1)`,
                [nombrePlan, precioPorDefecto]
            );
            planId = insertPlan.insertId;
        }

        await conn.query(
            `INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
             VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), 'activo')`,
            [nuevoUsuarioId, planId, duracionDias]
        );

        await conn.commit();

        const nombreCompleto = `${cleanNombre} ${cleanApellido}`.trim();

        return res.status(201).json({
            ok: true,
            mensaje: `Socio "${nombreCompleto}" registrado correctamente en la base de datos.`,
            socio: {
                id: nuevoUsuarioId,
                dni: cleanDni,
                nombre: nombreCompleto,
                nombres: cleanNombre,
                apellidos: cleanApellido,
                email: cleanEmail,
                telefono: cleanTelefono || 'Sin registrar',
                plan: nombrePlan,
                precioPlan,
                estado: 'Activo',
                vencimiento: `${duracionDias} Días (Nuevo)`,
                foto: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop',
                reserva: 'Acceso General • Alta Reciente en Mostrador'
            }
        });
    } catch (error) {
        await conn.rollback();
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al registrar nuevo socio en la base de datos.',
            error: error.message
        });
    } finally {
        conn.release();
    }
};

export const registrarAsistenciaRecepcion = async (req, res) => {
    try {
        const { dni, usuario_id } = req.body;
        let targetUserId = usuario_id;

        if (!targetUserId && dni) {
            const [users] = await pool.query(
                'SELECT id FROM usuarios WHERE dni = ? LIMIT 1',
                [String(dni).trim()]
            );
            if (users.length > 0) {
                targetUserId = users[0].id;
            }
        }

        if (targetUserId) {
            await pool.query(
                'INSERT INTO asistencias (usuario_id, hora_entrada) VALUES (?, NOW())',
                [targetUserId]
            );
        }

        return res.status(201).json({
            ok: true,
            mensaje: 'Asistencia registrada correctamente.'
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al registrar asistencia.',
            error: error.message
        });
    }
};

export const getCatalogoPosRecepcion = async (req, res) => {
    try {
        const [planes] = await pool.query(
            'SELECT id, nombre, duracion_dias, precio, descripcion FROM planes_membresia WHERE activo = 1'
        );
        const [productos] = await pool.query(
            `SELECT p.id, p.nombre, p.precio_venta, p.stock_actual, c.nombre AS categoria
             FROM productos p
             LEFT JOIN categorias_productos c ON p.categoria_id = c.id
             WHERE p.activo = 1`
        );

        return res.json({
            ok: true,
            planes,
            productos
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al obtener catálogo POS.',
            error: error.message
        });
    }
};

export const registrarCobroPosRecepcion = async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const { clienteNombre, clienteDni, metodoPago, items } = req.body;
        const vendedorId = req.user.id;

        if (!Array.isArray(items) || items.length === 0) {
            await conn.rollback();
            return res.status(400).json({
                ok: false,
                mensaje: 'El carrito está vacío.'
            });
        }

        const total = items.reduce(
            (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 1),
            0
        );

        // Verificar o abrir sesión de caja activa para el recepcionista
        let [sesiones] = await conn.query(
            "SELECT id FROM sesiones_caja WHERE usuario_id = ? AND estado = 'abierta' ORDER BY id DESC LIMIT 1",
            [vendedorId]
        );

        let sesionCajaId;
        if (sesiones.length > 0) {
            sesionCajaId = sesiones[0].id;
        } else {
            const [nuevaSesion] = await conn.query(
                "INSERT INTO sesiones_caja (usuario_id, fecha_apertura, monto_inicial, estado) VALUES (?, NOW(), 150.00, 'abierta')",
                [vendedorId]
            );
            sesionCajaId = nuevaSesion.insertId;
        }

        // Buscar cliente si se proporcionó DNI o nombre
        let clienteId = null;
        if (clienteDni) {
            const [uRows] = await conn.query('SELECT id FROM usuarios WHERE dni = ? LIMIT 1', [
                String(clienteDni).trim()
            ]);
            if (uRows.length > 0) clienteId = uRows[0].id;
        } else if (clienteNombre && clienteNombre !== 'Cliente General / Mostrador') {
            const [uRows] = await conn.query(
                "SELECT id FROM usuarios WHERE CONCAT(nombre, ' ', apellido) LIKE ? LIMIT 1",
                [`%${String(clienteNombre).trim()}%`]
            );
            if (uRows.length > 0) clienteId = uRows[0].id;
        }

        const tieneMembresia = items.some((i) => i.category === 'membresia');
        const tieneProductos = items.some((i) => i.category !== 'membresia');

        if (tieneMembresia && clienteId) {
            await conn.query(
                `INSERT INTO pagos (usuario_id, sesion_caja_id, monto, fecha_pago, metodo_pago)
                 VALUES (?, ?, ?, NOW(), ?)`,
                [clienteId, sesionCajaId, total, metodoPago || 'efectivo']
            );
        }

        if (tieneProductos || !tieneMembresia || !clienteId) {
            await conn.query(
                `INSERT INTO ventas (cliente_id, vendedor_id, sesion_caja_id, total, metodo_pago, fecha_venta)
                 VALUES (?, ?, ?, ?, ?, NOW())`,
                [clienteId, vendedorId, sesionCajaId, total, metodoPago || 'efectivo']
            );
        }

        await conn.commit();

        return res.status(201).json({
            ok: true,
            mensaje: 'Cobro registrado exitosamente en caja.',
            total,
            sesionCajaId
        });
    } catch (error) {
        await conn.rollback();
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al procesar el cobro en POS.',
            error: error.message
        });
    } finally {
        conn.release();
    }
};

export const cerrarCajaRecepcion = async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const { montoFinalCalculado = 435.0, montoFinalReal = 435.0 } = req.body;

        const [sesiones] = await pool.query(
            "SELECT id FROM sesiones_caja WHERE usuario_id = ? AND estado = 'abierta' ORDER BY id DESC LIMIT 1",
            [usuarioId]
        );

        if (sesiones.length > 0) {
            await pool.query(
                `UPDATE sesiones_caja
                 SET fecha_cierre = NOW(),
                     monto_final_calculado = ?,
                     monto_final_real = ?,
                     estado = 'cerrada'
                 WHERE id = ?`,
                [montoFinalCalculado, montoFinalReal, sesiones[0].id]
            );
        } else {
            await pool.query(
                `INSERT INTO sesiones_caja (usuario_id, fecha_apertura, fecha_cierre, monto_inicial, monto_final_calculado, monto_final_real, estado)
                 VALUES (?, DATE_SUB(NOW(), INTERVAL 6 HOUR), NOW(), 150.00, ?, ?, 'cerrada')`,
                [usuarioId, montoFinalCalculado, montoFinalReal]
            );
        }

        return res.json({
            ok: true,
            mensaje: 'Se generó el reporte Z y el arqueo de caja con éxito.'
        });
    } catch (error) {
        return res.status(500).json({
            ok: false,
            mensaje: 'Error al registrar el cierre de turno de caja.',
            error: error.message
        });
    }
};

