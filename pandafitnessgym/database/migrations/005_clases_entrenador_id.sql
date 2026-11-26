-- =============================================
-- Migración 005: Vincular clases_grupales con entrenador (usuarios.rol_id = 2)
-- =============================================
USE pandafitnessv2;

ALTER TABLE clases_grupales
    ADD COLUMN entrenador_id INT NULL AFTER instructor,
    ADD INDEX idx_clases_entrenador (entrenador_id),
    ADD CONSTRAINT fk_clases_entrenador
        FOREIGN KEY (entrenador_id) REFERENCES usuarios(id)
        ON DELETE SET NULL;
