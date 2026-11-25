import test from 'node:test';
import assert from 'node:assert/strict';
import { createVentasService } from './ventas.service.js';

test('getHistorialAdmin agrupa detalle_ventas y calcula resumen por método de pago', async () => {
    const service = createVentasService({
        repository: {
            async findVentas() {
                return [
                    {
                        id: 10,
                        cliente_id: 4,
                        vendedor_id: 3,
                        sesion_caja_id: 1,
                        total: 186.5,
                        metodo_pago: 'digital',
                        fecha_venta: '2026-11-25T15:00:00.000Z',
                        vendedor_nombre: 'Lucía',
                        vendedor_apellido: 'Pérez',
                        cliente_nombre: 'Diego',
                        cliente_apellido: 'Salazar',
                        cliente_dni: '71234567'
                    },
                    {
                        id: 9,
                        cliente_id: null,
                        vendedor_id: 3,
                        sesion_caja_id: 1,
                        total: 15.0,
                        metodo_pago: 'efectivo',
                        fecha_venta: '2026-11-25T14:00:00.000Z',
                        vendedor_nombre: 'Lucía',
                        vendedor_apellido: 'Pérez',
                        cliente_nombre: null,
                        cliente_apellido: null,
                        cliente_dni: null
                    }
                ];
            },
            async findDetallesByVentaIds(ids) {
                assert.deepEqual(ids, [10, 9]);
                return [
                    {
                        id: 1,
                        venta_id: 10,
                        producto_id: 1,
                        cantidad: 1,
                        precio_unitario: 180,
                        subtotal: 180,
                        producto_nombre: 'Proteína Whey 2kg',
                        producto_imagen_url: 'https://res.cloudinary.com/demo/whey.webp'
                    },
                    {
                        id: 2,
                        venta_id: 10,
                        producto_id: 4,
                        cantidad: 1,
                        precio_unitario: 6.5,
                        subtotal: 6.5,
                        producto_nombre: 'Bebida Isotónica',
                        producto_imagen_url: null
                    },
                    {
                        id: 3,
                        venta_id: 9,
                        producto_id: 7,
                        cantidad: 1,
                        precio_unitario: 15,
                        subtotal: 15,
                        producto_nombre: 'Toalla Microfibra',
                        producto_imagen_url: null
                    }
                ];
            },
            async findVendedores() {
                return [{ id: 3, nombre: 'Lucía Pérez', rol: 'recepcionista' }];
            }
        }
    });

    const data = await service.getHistorialAdmin({ metodoPago: 'todos' });

    assert.equal(data.ventas.length, 2);
    assert.equal(data.ventas[0].codigoTicket, 'VTA-0010');
    assert.equal(data.ventas[0].items.length, 2);
    assert.equal(data.ventas[0].totalUnidades, 2);
    assert.equal(data.ventas[0].cliente.nombre, 'Diego Salazar');
    assert.equal(data.ventas[1].cliente, null);
    assert.deepEqual(data.resumen, {
        totalVentas: 2,
        montoTotal: 201.5,
        totalEfectivo: 15,
        totalTarjeta: 0,
        totalDigital: 186.5
    });
    assert.equal(data.vendedores.length, 1);
});

test('getHistorialRecepcion fuerza el vendedorId del usuario autenticado y calcula rango 7dias', async () => {
    let capturedFilter = null;
    let detailsCalled = false;

    const service = createVentasService({
        repository: {
            async findVentas(filter) {
                capturedFilter = filter;
                return [];
            },
            async findDetallesByVentaIds() {
                detailsCalled = true;
                return [];
            }
        }
    });

    const fixedDate = new Date(2026, 10, 25, 12, 0, 0); // 2026-11-25
    const data = await service.getHistorialRecepcion(7, { rango: '7dias', metodoPago: 'tarjeta' }, fixedDate);

    assert.equal(capturedFilter.vendedorId, 7);
    assert.equal(capturedFilter.desde, '2026-11-19');
    assert.equal(capturedFilter.hasta, '2026-11-25');
    assert.equal(capturedFilter.metodoPago, 'tarjeta');
    assert.equal(detailsCalled, false);
    assert.equal(data.resumen.montoTotal, 0);
});
