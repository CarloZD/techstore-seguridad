CREATE TABLE IF NOT EXISTS tiendas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(150),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    tienda_id INT REFERENCES tiendas(id),
    mfa_habilitado BOOLEAN DEFAULT true,
    mfa_secret VARCHAR(100),
    activo BOOLEAN DEFAULT true,
    intentos_fallidos INT DEFAULT 0,
    bloqueado BOOLEAN DEFAULT false,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuario_roles (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id),
    rol_id INT REFERENCES roles(id),
    asignado_por INT REFERENCES usuarios(id),
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10,2) NOT NULL,
    stock INT NOT NULL,
    categoria VARCHAR(80),
    tienda_id INT REFERENCES tiendas(id),
    es_premium BOOLEAN DEFAULT false,
    creado_por INT REFERENCES usuarios(id),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mfa_codigos (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id),
    codigo VARCHAR(6) NOT NULL,
    intentos INT DEFAULT 0,
    usado BOOLEAN DEFAULT false,
    fecha_expiracion TIMESTAMP NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS logs_acciones (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id),
    accion VARCHAR(100) NOT NULL,
    tabla_afectada VARCHAR(100),
    registro_id INT,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO tiendas (nombre, direccion)
VALUES 
('Lima', 'Av. Principal 123'),
('Arequipa', 'Av. Tecnología 456'),
('Cusco', 'Av. Inca 789')
ON CONFLICT DO NOTHING;

INSERT INTO roles (nombre, descripcion)
VALUES 
('ADMIN', 'Acceso total al sistema'),
('GERENTE', 'Gestiona productos de su tienda'),
('EMPLEADO', 'Consulta productos y actualiza stock'),
('AUDITOR', 'Solo lectura y reportes')
ON CONFLICT DO NOTHING;