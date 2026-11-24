import test from 'node:test';
import assert from 'node:assert/strict';
import { createProductoService } from './producto.service.js';
import { AppError } from '../utils/AppError.js';

test('create sube imagen a Cloudinary y guarda url + public_id', async () => {
    const saved = [];
    const service = createProductoService({
        repository: {
            async create(payload) {
                saved.push(payload);
                return 42;
            },
            async findById(id) {
                return { id, ...saved[0] };
            }
        },
        mediaService: {
            async uploadProductImage() {
                return {
                    url: 'https://res.cloudinary.com/demo/image/upload/whey.webp',
                    publicId: 'pandafitness/productos/whey'
                };
            },
            async deleteImage() {
                return true;
            }
        }
    });

    const result = await service.create(
        {
            categoria_id: 1,
            nombre: 'Proteína Whey 2kg',
            precio_venta: 180,
            stock_actual: 10,
            activo: 1
        },
        { buffer: Buffer.from('fake-image') }
    );

    assert.equal(result.id, 42);
    assert.equal(result.producto.imagen_url, 'https://res.cloudinary.com/demo/image/upload/whey.webp');
    assert.equal(result.producto.imagen_public_id, 'pandafitness/productos/whey');
});

test('create limpia imagen huérfana en Cloudinary si falla el INSERT en BD', async () => {
    const deleted = [];
    const service = createProductoService({
        repository: {
            async create() {
                throw new Error('DB_WRITE_ERROR');
            }
        },
        mediaService: {
            async uploadProductImage() {
                return {
                    url: 'https://res.cloudinary.com/demo/image/upload/orphan.webp',
                    publicId: 'pandafitness/productos/orphan'
                };
            },
            async deleteImage(publicId) {
                deleted.push(publicId);
                return true;
            }
        }
    });

    await assert.rejects(
        () =>
            service.create(
                { categoria_id: 1, nombre: 'Creatina', precio_venta: 95, stock_actual: 5, activo: 1 },
                { buffer: Buffer.from('fake-image') }
            ),
        /DB_WRITE_ERROR/
    );

    assert.deepEqual(deleted, ['pandafitness/productos/orphan']);
});

test('update reemplaza imagen y elimina el public_id anterior en Cloudinary', async () => {
    const deleted = [];
    let updatedPayload = null;
    const service = createProductoService({
        repository: {
            async findById() {
                return {
                    id: 7,
                    categoria_id: 1,
                    nombre: 'Shaker',
                    imagen_url: 'https://res.cloudinary.com/demo/old.webp',
                    imagen_public_id: 'pandafitness/productos/old',
                    precio_venta: 25,
                    stock_actual: 12,
                    activo: 1
                };
            },
            async update(_id, payload) {
                updatedPayload = payload;
            }
        },
        mediaService: {
            async uploadProductImage() {
                return {
                    url: 'https://res.cloudinary.com/demo/new.webp',
                    publicId: 'pandafitness/productos/new'
                };
            },
            async deleteImage(publicId) {
                deleted.push(publicId);
                return true;
            }
        }
    });

    await service.update(7, { nombre: 'Shaker Pro' }, { buffer: Buffer.from('new-image') });

    assert.equal(updatedPayload.imagen_url, 'https://res.cloudinary.com/demo/new.webp');
    assert.equal(updatedPayload.imagen_public_id, 'pandafitness/productos/new');
    assert.deepEqual(deleted, ['pandafitness/productos/old']);
});

test('update lanza AppError 404 cuando el producto no existe', async () => {
    const service = createProductoService({
        repository: {
            async findById() {
                return null;
            }
        },
        mediaService: {}
    });

    await assert.rejects(
        () => service.update(999, { nombre: 'Fantasma' }),
        (err) => err instanceof AppError && err.statusCode === 404 && err.errorCode === 'PRODUCT_NOT_FOUND'
    );
});

test('remove borra imagen en Cloudinary cuando no tiene ventas asociadas', async () => {
    const deleted = [];
    let removedId = null;
    const service = createProductoService({
        repository: {
            async findById() {
                return { id: 5, imagen_public_id: 'pandafitness/productos/p5' };
            },
            async countSalesDetails() {
                return 0;
            },
            async remove(id) {
                removedId = id;
            }
        },
        mediaService: {
            async deleteImage(publicId) {
                deleted.push(publicId);
                return true;
            }
        }
    });

    await service.remove(5);
    assert.equal(removedId, 5);
    assert.deepEqual(deleted, ['pandafitness/productos/p5']);
});
