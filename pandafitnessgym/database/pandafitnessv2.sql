DROP DATABASE IF EXISTS pandafitnessv2;
CREATE DATABASE pandafitnessv2;
USE pandafitnessv2;

-- =============================================
-- 1. Tabla de Roles 
-- =============================================
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO roles (nombre) VALUES 
('administrador'), 
('entrenador'), 
('recepcionista'), 
('socio');

-- =============================================
-- 2. Tabla de Usuarios (Staff y Socios)
-- =============================================
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    dni VARCHAR(15) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(15) DEFAULT NULL,
    rol_id INT NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    activo TINYINT(1) DEFAULT 1,
    FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- Administrador por defecto
INSERT INTO usuarios (nombre, apellido, dni, email, password_hash, telefono, rol_id) 
VALUES ('Admin', 'Principal', '00000000', 'admin@pandafitness.com', 'hash_aqui', '999999999', 1);

-- =============================================
-- 3. Configuración Global
-- =============================================
CREATE TABLE configuracion (
    id INT AUTO_INCREMENT PRIMARY KEY,
    clave VARCHAR(50) NOT NULL UNIQUE,
    valor TEXT NOT NULL,
    descripcion VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB;

INSERT INTO configuracion (clave, valor, descripcion) VALUES 
('max_capacidad', '50', 'Aforo máximo permitido en sala'),
('api_key_stripe', 'sk_test_12345', 'Credenciales de pasarela de pago');

-- =============================================
-- 4. Planes de Membresía
-- =============================================
CREATE TABLE planes_membresia (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    duracion_dias INT NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    descripcion TEXT,
    activo TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

INSERT INTO planes_membresia (nombre, duracion_dias, precio, descripcion, activo) VALUES
('Plan Pro Panda', 30, 149.00, 'Acceso Total 24/7 con todas las áreas incluidas', 1),
('Membresía Activa', 30, 99.00, 'Acceso completo al área de musculación y cardio', 1),
('Plan Estudiante', 30, 70.00, 'Acceso exclusivo en horario matutino de 6:00 AM a 2:00 PM', 1),
('Tiquetera 10 Clases', 60, 120.00, 'Válido para 10 sesiones de clases grupales y funcionales', 0);

-- =============================================
-- 5. Membresías Asignadas
-- =============================================
CREATE TABLE membresias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    plan_id INT NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado ENUM('activo', 'expirado', 'cancelado') DEFAULT 'activo',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (plan_id) REFERENCES planes_membresia(id),
    INDEX idx_estado_fechas (estado, fecha_fin)
) ENGINE=InnoDB;

-- =============================================
-- 6. Control de Caja
-- =============================================
CREATE TABLE sesiones_caja (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    fecha_apertura DATETIME NOT NULL,
    fecha_cierre DATETIME DEFAULT NULL,
    monto_inicial DECIMAL(10,2) NOT NULL,
    monto_final_calculado DECIMAL(10,2) DEFAULT NULL,
    monto_final_real DECIMAL(10,2) DEFAULT NULL,
    estado ENUM('abierta', 'cerrada') DEFAULT 'abierta',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

-- =============================================
-- 7. Pagos (Ingresos por membresías)
-- =============================================
CREATE TABLE pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    membresia_id INT DEFAULT NULL,
    sesion_caja_id INT NULL,
    monto DECIMAL(10,2) NOT NULL,
    fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
    metodo_pago VARCHAR(50) DEFAULT 'efectivo',
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (membresia_id) REFERENCES membresias(id) ON DELETE SET NULL,
    FOREIGN KEY (sesion_caja_id) REFERENCES sesiones_caja(id)
) ENGINE=InnoDB;

-- =============================================
-- 8. Inventario
-- =============================================
CREATE TABLE categorias_productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO categorias_productos (nombre) VALUES
('Suplementos'),
('Bebidas'),
('Snacks Saludables'),
('Accesorios'),
('Ropa Deportiva');

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    categoria_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    precio_venta DECIMAL(10,2) NOT NULL,
    stock_actual INT NOT NULL DEFAULT 0,
    activo TINYINT(1) DEFAULT 1,
    FOREIGN KEY (categoria_id) REFERENCES categorias_productos(id)
) ENGINE=InnoDB;

INSERT INTO productos (categoria_id, nombre, precio_venta, stock_actual, activo) VALUES
(1, 'Proteína Whey 2kg', 180.00, 45, 1),
(2, 'Botella Agua 600ml', 3.00, 4, 1),
(1, 'Creatina Monohidratada 300g', 110.00, 2, 1),
(2, 'Bebida Isotónica Electrolitos 500ml', 6.50, 0, 1),
(3, 'Barra de Proteína Chocolate', 8.00, 25, 1),
(4, 'Shaker Pro Panda 700ml', 25.00, 18, 1),
(4, 'Toalla Microfibra Gym', 15.00, 3, 1);

-- =============================================
-- 9. Ventas (Ingresos por productos/POS)
-- =============================================
CREATE TABLE ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NULL,
    vendedor_id INT NOT NULL,
    sesion_caja_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50) DEFAULT 'efectivo',
    fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
    FOREIGN KEY (vendedor_id) REFERENCES usuarios(id),
    FOREIGN KEY (sesion_caja_id) REFERENCES sesiones_caja(id)
) ENGINE=InnoDB;

CREATE TABLE detalle_ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    venta_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
) ENGINE=InnoDB;

-- =============================================
-- 10. Asistencias (Ingreso sin reservas / Aforo)
-- =============================================
CREATE TABLE asistencias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    hora_entrada DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    hora_salida DATETIME DEFAULT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    INDEX idx_aforo_actual (hora_salida)
) ENGINE=InnoDB;