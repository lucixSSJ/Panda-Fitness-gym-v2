import pool from '../config/db.js';
import DniService from '../services/DniService.js';
import { ventasService } from '../services/ventas.service.js';
import { hashPassword } from '../utils/password.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/response.js';

export const consultarDniRecepcion = async (req, res, next) => {
    try {
        const result = await DniService.lookup(req.params.dni);
        return sendSuccess(res, result);
    } catch (error) {
        return next(error);
    }
};

export const getResumenRecepcion = async (req, res, next) => {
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
             LEFT JOIN membresias m ON m.id = (
                 SELECT m2.id FROM membresias m2
                 WHERE m2.usuario_id = u.id
                 ORDER BY m2.fecha_fin DESC, m2.id DESC
                 LIMIT 1
             )
             LEFT JOIN planes_membresia pm ON m.plan_id = pm.id
             ORDER BY a.hora_entrada DESC
             LIMIT 10`
        );

        const maxCapacidad = Number(capRow?.valor || 80);
        const enSala = Number(aforoRow?.enSala || 0);
        const ventaMostradorTurno =
            Number(ventasHoyRow?.totalVentasHoy || 0) + Number(pagosHoyRow?.totalPagosHoy || 0);

        return sendSuccess(res, {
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
        return next(error);
    }
};

export const getSociosRecepcion = async (req, res, next) => {
    try {
        const [rows] = await pool.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, u.activo, u.fecha_registro,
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
             WHERE u.rol_id = 4
             ORDER BY u.id DESC`
        );

        const socios = rows.map((r) => {
            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);
            const tieneMembresia = Boolean(r.membresia_id);
            const fechaFin = r.fecha_fin ? new Date(r.fecha_fin) : null;
            if (fechaFin) fechaFin.setHours(0, 0, 0, 0);

            const vencidoPorFecha = fechaFin ? fechaFin < hoy : true;
            const esActivo =
                Boolean(r.activo) &&
                tieneMembresia &&
                r.estado_membresia === 'activo' &&
                !vencidoPorFecha;

            const vencimientoTexto = fechaFin
                ? fechaFin.toLocaleDateString('es-PE', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                  })
                : 'Sin membresía';

            return {
                id: r.id,
                codigoSocio: r.codigo_socio || `PF-${String(r.id).padStart(4, '0')}`,
                dni: r.dni,
                nombre: `${r.nombre} ${r.apellido}`.trim(),
                nombres: r.nombre,
                apellidos: r.apellido,
                email: r.email,
                telefono: r.telefono || 'Sin registrar',
                plan: r.plan_nombre || 'Sin plan',
                precioPlan: Number(r.plan_precio || 0),
                estado: esActivo ? 'Activo' : 'Vencido',
                vencimiento: vencimientoTexto,
                fecha_fin: r.fecha_fin,
                foto: null,
                reserva: esActivo
                    ? 'Acceso Sala General • Membresía Vigente'
                    : tieneMembresia
                      ? 'Sin reserva activa (Membresía Vencida)'
                      : 'Sin membresía asignada'
            };
        });

        return sendSuccess(res, { socios });
    } catch (error) {
        return next(error);
    }
};

export const createSocioRecepcion = async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const { dni, nombre, apellido, telefono, email, plan_id, plan, metodoPago } = req.body;
        const cleanEmail = email || `socio.${dni}@pandafitness.com`;

        const [existentes] = await conn.query(
            'SELECT id, dni, email FROM usuarios WHERE dni = ? OR email = ? LIMIT 1',
            [dni, cleanEmail]
        );

        if (existentes.length > 0) {
            const dup = existentes[0];
            if (dup.dni === dni) {
                throw new AppError(
                    `Ya existe un usuario registrado con el DNI ${dni}.`,
                    409,
                    'MEMBER_DUPLICATE_DNI'
                );
            }
            throw new AppError(
                `Ya existe un usuario registrado con el correo ${cleanEmail}.`,
                409,
                'MEMBER_DUPLICATE_EMAIL'
            );
        }

        // Resolver plan real desde planes_membresia (por plan_id o nombre)
        let planesRows = [];
        if (plan_id) {
            [planesRows] = await conn.query(
                'SELECT id, nombre, duracion_dias, precio FROM planes_membresia WHERE id = ? AND activo = 1 LIMIT 1',
                [plan_id]
            );
        } else if (plan) {
            [planesRows] = await conn.query(
                'SELECT id, nombre, duracion_dias, precio FROM planes_membresia WHERE nombre = ? AND activo = 1 LIMIT 1',
                [plan]
            );
        } else {
            [planesRows] = await conn.query(
                'SELECT id, nombre, duracion_dias, precio FROM planes_membresia WHERE activo = 1 ORDER BY id ASC LIMIT 1'
            );
        }

        if (planesRows.length === 0) {
            throw new AppError(
                'El plan seleccionado no existe o está inactivo. Actualiza el catálogo de planes.',
                404,
                'PLAN_NOT_FOUND'
            );
        }

        const selectedPlan = planesRows[0];
        const planId = selectedPlan.id;
        const nombrePlan = selectedPlan.nombre;
        const duracionDias = Number(selectedPlan.duracion_dias || 30);
        const precioPlan = Number(selectedPlan.precio || 0);

        const encryptedPassword = hashPassword(dni);

        const [userResult] = await conn.query(
            `INSERT INTO usuarios (nombre, apellido, dni, email, password_hash, telefono, rol_id, activo, debe_cambiar_password)
             VALUES (?, ?, ?, ?, ?, ?, 4, 1, 1)`,
            [nombre, apellido, dni, cleanEmail, encryptedPassword, telefono]
        );

        const nuevoUsuarioId = userResult.insertId;
        const codigoSocio = `PF-${String(nuevoUsuarioId).padStart(4, '0')}`;
        await conn.query(
            'INSERT IGNORE INTO perfil_socios (usuario_id, codigo_socio) VALUES (?, ?)',
            [nuevoUsuarioId, codigoSocio]
        );

        const [membresiaResult] = await conn.query(
            `INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
             VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), 'activo')`,
            [nuevoUsuarioId, planId, duracionDias]
        );

        // Registrar el pago inicial de la membresía en la sesión de caja activa del recepcionista
        const vendedorId = req.user.id;
        const [sesiones] = await conn.query(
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

        const [pagoResult] = await conn.query(
            `INSERT INTO pagos (usuario_id, membresia_id, sesion_caja_id, monto, fecha_pago, metodo_pago)
             VALUES (?, ?, ?, ?, NOW(), ?)`,
            [nuevoUsuarioId, membresiaResult.insertId, sesionCajaId, precioPlan, metodoPago || 'efectivo']
        );

        await conn.commit();

        const fechaFin = new Date();
        fechaFin.setDate(fechaFin.getDate() + duracionDias);
        const vencimientoTexto = fechaFin.toLocaleDateString('es-PE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });

        const nombreCompleto = `${nombre} ${apellido}`.trim();

        return sendSuccess(
            res,
            {
                mensaje: `Socio "${nombreCompleto}" registrado y cobrado correctamente.`,
                pagoId: pagoResult.insertId,
                montoCobrado: precioPlan,
                socio: {
                    id: nuevoUsuarioId,
                    codigoSocio,
                    dni,
                    nombre: nombreCompleto,
                    nombres: nombre,
                    apellidos: apellido,
                    email: cleanEmail,
                    telefono: telefono || 'Sin registrar',
                    plan: nombrePlan,
                    planId,
                    duracionDias,
                    precioPlan,
                    estado: 'Activo',
                    vencimiento: vencimientoTexto,
                    fecha_fin: fechaFin.toISOString(),
                    foto: null,
                    reserva: 'Acceso Sala General • Membresía Vigente'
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

export const registrarAsistenciaRecepcion = async (req, res, next) => {
    try {
        const { dni, usuario_id } = req.body;
        let targetUserId = usuario_id;

        if (!targetUserId && dni) {
            const [users] = await pool.query('SELECT id FROM usuarios WHERE dni = ? LIMIT 1', [dni]);
            if (users.length > 0) {
                targetUserId = users[0].id;
            }
        }

        if (!targetUserId) {
            throw new AppError(
                'No se encontró ningún socio registrado con los datos proporcionados.',
                404,
                'MEMBER_NOT_FOUND'
            );
        }

        const [result] = await pool.query(
            'INSERT INTO asistencias (usuario_id, hora_entrada) VALUES (?, NOW())',
            [targetUserId]
        );

        return sendSuccess(
            res,
            {
                id: result.insertId,
                usuario_id: targetUserId,
                mensaje: 'Asistencia registrada correctamente.'
            },
            201
        );
    } catch (error) {
        return next(error);
    }
};

export const getCatalogoPosRecepcion = async (req, res, next) => {
    try {
        const [planes] = await pool.query(
            'SELECT id, nombre, duracion_dias, precio, descripcion FROM planes_membresia WHERE activo = 1 ORDER BY id ASC'
        );
        const [productos] = await pool.query(
            `SELECT p.id, p.categoria_id, p.nombre, p.imagen_url, p.precio_venta, p.stock_actual,
                    COALESCE(c.nombre, 'General') AS categoria
             FROM productos p
             LEFT JOIN categorias_productos c ON p.categoria_id = c.id
             WHERE p.activo = 1
             ORDER BY p.stock_actual DESC, p.id DESC`
        );

        return sendSuccess(res, { planes, productos });
    } catch (error) {
        return next(error);
    }
};

export const cobrarMembresiaRecepcion = async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const { socio_id, plan_id, metodoPago } = req.body;
        const vendedorId = req.user.id;

        const [socioRows] = await conn.query(
            `SELECT u.id, u.nombre, u.apellido, u.dni, u.email, u.telefono, ps.codigo_socio
             FROM usuarios u
             LEFT JOIN perfil_socios ps ON ps.usuario_id = u.id
             WHERE u.id = ? AND u.rol_id = 4
             LIMIT 1`,
            [socio_id]
        );
        if (socioRows.length === 0) {
            throw new AppError('Socio no encontrado.', 404, 'MEMBER_NOT_FOUND');
        }
        const socio = socioRows[0];

        const [planRows] = await conn.query(
            'SELECT id, nombre, duracion_dias, precio FROM planes_membresia WHERE id = ? AND activo = 1 LIMIT 1',
            [plan_id]
        );
        if (planRows.length === 0) {
            throw new AppError('El plan seleccionado no existe o está inactivo.', 404, 'PLAN_NOT_FOUND');
        }
        const plan = planRows[0];
        const duracionDias = Number(plan.duracion_dias || 30);
        const monto = Number(plan.precio || 0);

        // Si tiene membresía vigente a futuro, extiende desde su fecha_fin; si venció, empieza hoy
        const [memActual] = await conn.query(
            `SELECT id, fecha_fin, estado
             FROM membresias
             WHERE usuario_id = ?
             ORDER BY fecha_fin DESC, id DESC
             LIMIT 1 FOR UPDATE`,
            [socio_id]
        );

        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        let baseDate = hoy;

        if (memActual.length > 0 && memActual[0].estado === 'activo' && memActual[0].fecha_fin) {
            const existingEnd = new Date(memActual[0].fecha_fin);
            existingEnd.setHours(0, 0, 0, 0);
            if (existingEnd >= hoy) {
                baseDate = existingEnd;
            }
        }

        const fechaInicioSql = baseDate.toISOString().slice(0, 10);
        const fechaFinDate = new Date(baseDate);
        fechaFinDate.setDate(fechaFinDate.getDate() + duracionDias);
        const fechaFinSql = fechaFinDate.toISOString().slice(0, 10);

        // Marcar expiradas anteriores que ya vencieron
        await conn.query(
            "UPDATE membresias SET estado = 'expirado' WHERE usuario_id = ? AND estado = 'activo' AND fecha_fin < CURDATE()",
            [socio_id]
        );

        const [memResult] = await conn.query(
            `INSERT INTO membresias (usuario_id, plan_id, fecha_inicio, fecha_fin, estado)
             VALUES (?, ?, ?, ?, 'activo')`,
            [socio_id, plan.id, fechaInicioSql, fechaFinSql]
        );

        // Obtener o abrir sesión de caja activa del recepcionista
        const [sesiones] = await conn.query(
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

        const [pagoResult] = await conn.query(
            `INSERT INTO pagos (usuario_id, membresia_id, sesion_caja_id, monto, fecha_pago, metodo_pago)
             VALUES (?, ?, ?, ?, NOW(), ?)`,
            [socio_id, memResult.insertId, sesionCajaId, monto, metodoPago]
        );

        await conn.commit();

        const vencimientoTexto = fechaFinDate.toLocaleDateString('es-PE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });

        const nombreCompleto = `${socio.nombre} ${socio.apellido}`.trim();

        return sendSuccess(
            res,
            {
                mensaje: `Plan "${plan.nombre}" cobrado y activado para ${nombreCompleto}.`,
                pagoId: pagoResult.insertId,
                membresiaId: memResult.insertId,
                monto,
                socio: {
                    id: socio.id,
                    codigoSocio: socio.codigo_socio || `PF-${String(socio.id).padStart(4, '0')}`,
                    dni: socio.dni,
                    nombre: nombreCompleto,
                    nombres: socio.nombre,
                    apellidos: socio.apellido,
                    email: socio.email,
                    telefono: socio.telefono || 'Sin registrar',
                    plan: plan.nombre,
                    precioPlan: monto,
                    estado: 'Activo',
                    vencimiento: vencimientoTexto,
                    fecha_fin: fechaFinSql,
                    foto: null,
                    reserva: 'Acceso Sala General • Membresía Vigente'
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

export const registrarCobroPosRecepcion = async (req, res, next) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const { cliente_id, clienteNombre, clienteDni, metodoPago, items } = req.body;
        const vendedorId = req.user.id;

        // Verificar o abrir sesión de caja activa para el recepcionista
        const [sesiones] = await conn.query(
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

        // Buscar cliente solo si se vinculó un socio (venta anónima si queda en null)
        let clienteId = null;
        if (cliente_id) {
            const [uRows] = await conn.query(
                'SELECT id FROM usuarios WHERE id = ? AND rol_id = 4 LIMIT 1',
                [cliente_id]
            );
            if (uRows.length > 0) clienteId = uRows[0].id;
        } else if (clienteDni) {
            const [uRows] = await conn.query('SELECT id FROM usuarios WHERE dni = ? LIMIT 1', [clienteDni]);
            if (uRows.length > 0) clienteId = uRows[0].id;
        } else if (clienteNombre && clienteNombre !== 'Cliente General / Mostrador') {
            const [uRows] = await conn.query(
                "SELECT id FROM usuarios WHERE CONCAT(nombre, ' ', apellido) LIKE ? LIMIT 1",
                [`%${clienteNombre}%`]
            );
            if (uRows.length > 0) clienteId = uRows[0].id;
        }

        const membresiaItems = items.filter((i) => i.category === 'membresia');
        const productoItems = items.filter((i) => i.category !== 'membresia');

        const totalMembresias = membresiaItems.reduce(
            (acc, item) => acc + Number(item.price) * Number(item.quantity),
            0
        );
        const totalProductos = productoItems.reduce(
            (acc, item) => acc + Number(item.price) * Number(item.quantity),
            0
        );
        const total = Number((totalMembresias + totalProductos).toFixed(2));

        let pagoId = null;
        let ventaId = null;

        // 1. Cobro de membresías -> tabla `pagos` (sin duplicar en `ventas`)
        if (membresiaItems.length > 0) {
            if (!clienteId) {
                throw new AppError(
                    'Debes seleccionar un socio registrado en el sistema para cobrar una membresía.',
                    400,
                    'POS_MEMBER_REQUIRED'
                );
            }

            const [memRows] = await conn.query(
                'SELECT id FROM membresias WHERE usuario_id = ? ORDER BY fecha_fin DESC, id DESC LIMIT 1',
                [clienteId]
            );
            const membresiaId = memRows.length > 0 ? memRows[0].id : null;

            const [pagoResult] = await conn.query(
                `INSERT INTO pagos (usuario_id, membresia_id, sesion_caja_id, monto, fecha_pago, metodo_pago)
                 VALUES (?, ?, ?, ?, NOW(), ?)`,
                [clienteId, membresiaId, sesionCajaId, totalMembresias, metodoPago]
            );
            pagoId = pagoResult.insertId;
        }

        // 2. Cobro de productos -> tabla `ventas`, `detalle_ventas` y descuento de `stock_actual`
        if (productoItems.length > 0) {
            const [ventaResult] = await conn.query(
                `INSERT INTO ventas (cliente_id, vendedor_id, sesion_caja_id, total, metodo_pago, fecha_venta)
                 VALUES (?, ?, ?, ?, ?, NOW())`,
                [clienteId, vendedorId, sesionCajaId, totalProductos, metodoPago]
            );
            ventaId = ventaResult.insertId;

            for (const item of productoItems) {
                const numericId =
                    item.producto_id ||
                    (typeof item.id === 'number' || /^\d+$/.test(String(item.id || ''))
                        ? Number(item.id)
                        : null);
                const itemLabel = item.name || item.title || item.cartName || '';

                let prodRows = [];
                if (numericId) {
                    [prodRows] = await conn.query(
                        'SELECT id, nombre, stock_actual FROM productos WHERE id = ? FOR UPDATE',
                        [numericId]
                    );
                } else if (itemLabel) {
                    [prodRows] = await conn.query(
                        'SELECT id, nombre, stock_actual FROM productos WHERE LOWER(nombre) LIKE LOWER(?) LIMIT 1 FOR UPDATE',
                        [`%${itemLabel.split('(')[0].trim()}%`]
                    );
                }

                if (prodRows.length > 0) {
                    const producto = prodRows[0];
                    if (producto.stock_actual < item.quantity) {
                        throw new AppError(
                            `Stock insuficiente para "${producto.nombre}" (disponible: ${producto.stock_actual}).`,
                            409,
                            'INSUFFICIENT_STOCK'
                        );
                    }

                    const subtotal = Number((Number(item.price) * Number(item.quantity)).toFixed(2));
                    await conn.query(
                        `INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
                         VALUES (?, ?, ?, ?, ?)`,
                        [ventaId, producto.id, item.quantity, item.price, subtotal]
                    );

                    await conn.query(
                        'UPDATE productos SET stock_actual = stock_actual - ? WHERE id = ?',
                        [item.quantity, producto.id]
                    );
                }
            }
        }

        await conn.commit();

        return sendSuccess(
            res,
            {
                mensaje: 'Cobro registrado exitosamente en caja.',
                total,
                totalMembresias,
                totalProductos,
                sesionCajaId,
                pagoId,
                ventaId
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

export const cerrarCajaRecepcion = async (req, res, next) => {
    try {
        const usuarioId = req.user.id;
        const { montoFinalCalculado, montoFinalReal } = req.body;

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

        return sendSuccess(res, {
            mensaje: 'Se generó el reporte Z y el arqueo de caja con éxito.'
        });
    } catch (error) {
        return next(error);
    }
};

export const getVentasRecepcion = async (req, res, next) => {
    try {
        const data = await ventasService.getHistorialRecepcion(
            req.user.id,
            req.validatedQuery || req.query
        );
        return sendSuccess(res, data);
    } catch (error) {
        return next(error);
    }
};
