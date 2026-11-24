-- =============================================
-- Migración 004: Columnas de imagen (Cloudinary) en tabla productos
-- =============================================
USE pandafitnessv2;

ALTER TABLE productos
    ADD COLUMN imagen_url VARCHAR(500) NULL AFTER nombre,
    ADD COLUMN imagen_public_id VARCHAR(255) NULL AFTER imagen_url;
