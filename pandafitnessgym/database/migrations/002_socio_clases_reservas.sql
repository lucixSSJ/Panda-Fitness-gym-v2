-- =============================================
-- Migración 002: Clases Grupales y Reservas (Portal del Socio)
-- =============================================
USE pandafitnessv2;

CREATE TABLE IF NOT EXISTS clases_grupales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    instructor VARCHAR(120) NOT NULL,
    dia_semana VARCHAR(30) NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    sala VARCHAR(80) NOT NULL DEFAULT 'Sala Funcional',
    cupo_maximo INT NOT NULL DEFAULT 20,
    nivel VARCHAR(40) NOT NULL DEFAULT 'Todos los niveles',
    categoria VARCHAR(50) NOT NULL DEFAULT 'funcional',
    activo TINYINT(1) NOT NULL DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reservas_clases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    clase_id INT NOT NULL,
    socio_id INT NOT NULL,
    fecha_clase DATE NOT NULL,
    estado ENUM('confirmada', 'cancelada', 'asistio') NOT NULL DEFAULT 'confirmada',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clase_id) REFERENCES clases_grupales(id) ON DELETE CASCADE,
    FOREIGN KEY (socio_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    UNIQUE KEY uq_reserva_clase_socio_fecha (clase_id, socio_id, fecha_clase),
    INDEX idx_reservas_socio_fecha (socio_id, fecha_clase, estado)
) ENGINE=InnoDB;

-- Seed inicial de clases grupales solo si la tabla está vacía
INSERT INTO clases_grupales (nombre, instructor, dia_semana, hora_inicio, hora_fin, sala, cupo_maximo, nivel, categoria)
SELECT * FROM (
    SELECT 'Spinning Pro' AS nombre, 'Coach Andrea Gómez' AS instructor, 'Lunes a Sábado' AS dia_semana, '07:00:00' AS hora_inicio, '07:50:00' AS hora_fin, 'Sala Cycling' AS sala, 18 AS cupo_maximo, 'Intermedio' AS nivel, 'cardio' AS categoria
    UNION ALL SELECT 'CrossFit WOD', 'Coach Luis Paredes', 'Lunes a Viernes', '18:00:00', '19:00:00', 'Box Funcional', 16, 'Avanzado', 'fuerza'
    UNION ALL SELECT 'Zumba Masterclass', 'Coach Sofía Vargas', 'Martes y Jueves', '19:15:00', '20:15:00', 'Salón Principal', 25, 'Todos los niveles', 'baile'
    UNION ALL SELECT 'HIIT Quema Grasa', 'Coach Diego Ramos', 'Lunes, Miércoles y Viernes', '08:30:00', '09:15:00', 'Zona Funcional', 20, 'Intermedio', 'cardio'
    UNION ALL SELECT 'Yoga & Movilidad', 'Coach Camila Torres', 'Sábados', '10:00:00', '11:00:00', 'Sala Zen', 15, 'Principiante', 'movilidad'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM clases_grupales LIMIT 1);
