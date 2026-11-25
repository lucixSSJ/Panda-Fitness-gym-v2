import { ventasRepository } from '../repositories/ventas.repository.js';

function formatLocalIsoDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function resolveDateRange(rango, now = new Date()) {
    const end = new Date(now);
    const start = new Date(now);

    if (rango === '7dias') {
        start.setDate(start.getDate() - 6);
    } else if (rango === '30dias') {
        start.setDate(start.getDate() - 29);
    }

    return {
        desde: formatLocalIsoDate(start),
        hasta: formatLocalIsoDate(end)
    };
}

function hydrateVentasWithDetails(ventaRows, detailRows) {
    const detailsByVenta = new Map();

    for (const d of detailRows) {
        const list = detailsByVenta.get(d.venta_id) || [];
        list.push({
            id: d.id,
            productoId: d.producto_id,
            nombre: d.producto_nombre || `Producto #${d.producto_id}`,
            imagenUrl: d.producto_imagen_url || null,
            cantidad: Number(d.cantidad || 0),
            precioUnitario: Number(d.precio_unitario || 0),
            subtotal: Number(d.subtotal || 0)
        });
        detailsByVenta.set(d.venta_id, list);
    }

    const resumen = {
        totalVentas: ventaRows.length,
        montoTotal: 0,
        totalEfectivo: 0,
        totalTarjeta: 0,
        totalDigital: 0
    };

    const ventas = ventaRows.map((v) => {
        const total = Number(v.total || 0);
        const metodo = String(v.metodo_pago || 'efectivo').toLowerCase();

        resumen.montoTotal += total;
        if (metodo === 'tarjeta') resumen.totalTarjeta += total;
        else if (metodo === 'digital') resumen.totalDigital += total;
        else resumen.totalEfectivo += total;

        const items = detailsByVenta.get(v.id) || [];
        const totalUnidades = items.reduce((acc, item) => acc + item.cantidad, 0);

        return {
            id: v.id,
            codigoTicket: `VTA-${String(v.id).padStart(4, '0')}`,
            sesionCajaId: v.sesion_caja_id,
            total,
            metodoPago: metodo,
            fechaVenta: v.fecha_venta,
            vendedor: {
                id: v.vendedor_id,
                nombre: `${v.vendedor_nombre || ''} ${v.vendedor_apellido || ''}`.trim()
            },
            cliente: v.cliente_id
                ? {
                      id: v.cliente_id,
                      nombre: `${v.cliente_nombre || ''} ${v.cliente_apellido || ''}`.trim(),
                      dni: v.cliente_dni || ''
                  }
                : null,
            totalUnidades,
            items
        };
    });

    resumen.montoTotal = Number(resumen.montoTotal.toFixed(2));
    resumen.totalEfectivo = Number(resumen.totalEfectivo.toFixed(2));
    resumen.totalTarjeta = Number(resumen.totalTarjeta.toFixed(2));
    resumen.totalDigital = Number(resumen.totalDigital.toFixed(2));

    return { ventas, resumen };
}

export function createVentasService({ repository = ventasRepository } = {}) {
    return {
        async getHistorialAdmin(filters = {}) {
            const [ventaRows, vendedores] = await Promise.all([
                repository.findVentas({
                    desde: filters.desde,
                    hasta: filters.hasta,
                    metodoPago: filters.metodoPago,
                    vendedorId: filters.vendedorId
                }),
                repository.findVendedores()
            ]);

            const ventaIds = ventaRows.map((v) => v.id);
            const detailRows = ventaIds.length > 0 ? await repository.findDetallesByVentaIds(ventaIds) : [];
            const { ventas, resumen } = hydrateVentasWithDetails(ventaRows, detailRows);

            return {
                ventas,
                resumen,
                vendedores
            };
        },

        async getHistorialRecepcion(vendedorId, filters = {}, now = new Date()) {
            const rango = filters.rango || 'hoy';
            const { desde, hasta } = resolveDateRange(rango, now);

            const ventaRows = await repository.findVentas({
                desde,
                hasta,
                metodoPago: filters.metodoPago,
                vendedorId
            });

            const ventaIds = ventaRows.map((v) => v.id);
            const detailRows = ventaIds.length > 0 ? await repository.findDetallesByVentaIds(ventaIds) : [];
            const { ventas, resumen } = hydrateVentasWithDetails(ventaRows, detailRows);

            return {
                rango,
                desde,
                hasta,
                ventas,
                resumen
            };
        }
    };
}

export const ventasService = createVentasService();
