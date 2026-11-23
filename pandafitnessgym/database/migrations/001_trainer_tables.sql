-- =============================================
-- Migración 001: Tablas del módulo de Entrenador
-- =============================================
USE pandafitnessv2;

CREATE TABLE IF NOT EXISTS ejercicios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    grupo_muscular VARCHAR(40) NOT NULL,
    equipamiento VARCHAR(120) NOT NULL,
    creado_por INT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (creado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS rutinas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    entrenador_id INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    frecuencia_semanal VARCHAR(40) DEFAULT '4 Días / sem',
    vigencia VARCHAR(40) DEFAULT '4 Semanas',
    ejercicios_json TEXT NOT NULL,
    activa TINYINT(1) DEFAULT 1,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (socio_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (entrenador_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_rutinas_socio_activa (socio_id, activa)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS antropometria (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL,
    entrenador_id INT NOT NULL,
    peso_kg DECIMAL(5,2) NOT NULL,
    estatura_cm DECIMAL(5,2) NOT NULL,
    cintura_cm DECIMAL(5,2) NULL,
    pecho_cm DECIMAL(5,2) NULL,
    imc DECIMAL(4,1) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (socio_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (entrenador_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_antropometria_socio (socio_id, fecha_registro)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notas_entrenador (
    id INT AUTO_INCREMENT PRIMARY KEY,
    socio_id INT NOT NULL UNIQUE,
    entrenador_id INT NOT NULL,
    nota TEXT NOT NULL,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (socio_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (entrenador_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS novedades_sala (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrenador_id INT NOT NULL,
    nota TEXT NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (entrenador_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed inicial de ejercicios solo si la tabla está vacía
INSERT INTO ejercicios (nombre, grupo_muscular, equipamiento)
SELECT * FROM (
    SELECT 'Press de Banca Plano' AS nombre, 'pecho' AS grupo_muscular, 'Barra Olímpica' AS equipamiento
    UNION ALL SELECT 'Sentadilla Libre', 'piernas', 'Cuádriceps / Glúteo'
    UNION ALL SELECT 'Jalón al Pecho', 'espalda', 'Dorsal Ancho'
    UNION ALL SELECT 'Press Militar Sentado', 'hombros', 'Mancuernas'
    UNION ALL SELECT 'Curl de Bíceps Scott', 'brazos', 'Bíceps Braquial'
    UNION ALL SELECT 'Plancha Abdominal', 'core', 'Resistencia Estática'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM ejercicios LIMIT 1);
