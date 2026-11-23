-- =============================================
-- Migración 003: Flag debe_cambiar_password y Perfiles por Rol (Extensión 1:1)
-- =============================================
USE pandafitnessv2;

-- 1. Columna para forzar cambio de contraseña en primer ingreso (ej. socios creados con DNI)
ALTER TABLE usuarios
    ADD COLUMN debe_cambiar_password TINYINT(1) NOT NULL DEFAULT 0 AFTER activo;

-- 2. Perfil extendido de Socios (rol_id = 4)
CREATE TABLE IF NOT EXISTS perfil_socios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    codigo_socio VARCHAR(20) NOT NULL UNIQUE,
    fecha_nacimiento DATE NULL,
    genero ENUM('M', 'F', 'Otro') NULL,
    objetivo VARCHAR(120) NULL,
    contacto_emergencia_nombre VARCHAR(120) NULL,
    contacto_emergencia_telefono VARCHAR(20) NULL,
    observaciones_medicas TEXT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_perfil_socios_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 3. Perfil extendido de Entrenadores (rol_id = 2)
CREATE TABLE IF NOT EXISTS perfil_entrenadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    especialidad VARCHAR(100) NULL,
    certificacion VARCHAR(150) NULL,
    turno ENUM('mañana', 'tarde', 'noche', 'rotativo') NOT NULL DEFAULT 'rotativo',
    biografia TEXT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_perfil_entrenadores_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 4. Perfil extendido de Recepcionistas (rol_id = 3)
CREATE TABLE IF NOT EXISTS perfil_recepcionistas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    turno ENUM('mañana', 'tarde', 'noche', 'rotativo') NOT NULL DEFAULT 'rotativo',
    sede VARCHAR(100) NOT NULL DEFAULT 'Sede Principal',
    caja_asignada VARCHAR(50) NOT NULL DEFAULT 'Caja 1',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_perfil_recepcionistas_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 5. Backfill inicial para usuarios ya existentes según su rol
INSERT IGNORE INTO perfil_socios (usuario_id, codigo_socio)
SELECT id, CONCAT('PF-', LPAD(id, 4, '0'))
FROM usuarios
WHERE rol_id = 4;

INSERT IGNORE INTO perfil_entrenadores (usuario_id)
SELECT id
FROM usuarios
WHERE rol_id = 2;

INSERT IGNORE INTO perfil_recepcionistas (usuario_id)
SELECT id
FROM usuarios
WHERE rol_id = 3;
