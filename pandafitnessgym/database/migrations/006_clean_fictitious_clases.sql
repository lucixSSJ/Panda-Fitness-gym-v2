-- =============================================
-- Migración 006: Eliminar clases semilla ficticias sin entrenador real asignado
-- =============================================
USE pandafitnessv2;

DELETE FROM clases_grupales
WHERE entrenador_id IS NULL;
