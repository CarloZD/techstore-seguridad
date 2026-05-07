# TechStore Seguridad

Sistema web para la gestión segura de inventario de productos de la empresa TechStore.

El proyecto implementa autenticación, autorización por roles, autorización por atributos y registro de acciones del sistema.

---

## Tecnologías utilizadas

- Node.js
- Express
- PostgreSQL
- React
- Vite
- Docker
- JWT
- Bcrypt
- Axios
- React Router DOM

---

## Funcionalidades principales

### Autenticación

- Registro de usuarios
- Inicio de sesión
- Validación de contraseña segura
- Bloqueo después de 5 intentos fallidos
- Generación de token JWT
- Verificación MFA mediante código de 6 dígitos

### RBAC

Control de acceso basado en roles.

Roles implementados:

- ADMIN
- GERENTE
- EMPLEADO
- AUDITOR

Permisos principales:

- ADMIN: acceso total al sistema.
- GERENTE: gestión limitada a su tienda.
- EMPLEADO: operaciones limitadas sobre productos.
- AUDITOR: solo lectura y consulta de logs.

### ABAC

Control de acceso basado en atributos.

Atributos utilizados:

- Rol del usuario
- Tienda asignada
- Producto premium
- Campo que se desea modificar

Reglas principales para productos:

| Acción | ADMIN | GERENTE | EMPLEADO | AUDITOR |
|---|---|---|---|---|
| Consultar | Todos | Solo su tienda | Solo su tienda | Todos |
| Crear | Cualquier tienda | Solo su tienda | Solo no premium en su tienda | No |
| Actualizar | Todo | Su tienda, excepto categoría | Solo stock | No |
| Eliminar | Cualquiera | Solo no premium de su tienda | No | No |

---

## Módulos del sistema

- Login
- MFA
- Dashboard
- Gestión de roles
- Gestión de usuarios
- Gestión de productos
- Logs del sistema

---

## Estructura del proyecto

```txt
techstore-seguridad/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── Dockerfile
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── api.js
│   │   ├── App.jsx
│   │   └── index.css
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── schema.sql
│
├── docker-compose.yml
└── README.md
```

---

## Variables de entorno

Crear un archivo `.env` dentro de la carpeta `backend`.

```env
PORT=3000

DB_HOST=postgres
DB_PORT=5432
DB_NAME=techstore_db
DB_USER=postgres
DB_PASSWORD=123456

JWT_SECRET=techstore_super_secret_2026
JWT_EXPIRES_IN=1h
```

---

## Ejecución del proyecto con Docker

Desde la raíz del proyecto ejecutar:

```bash
docker compose up -d --build
```

Verificar contenedores:

```bash
docker ps
```

Deben aparecer:

```txt
techstore_backend
techstore_frontend
techstore_db
```

---

## Crear base de datos y tablas

Ejecutar:

```bash
docker exec -i techstore_db psql -U postgres -d techstore_db < database/schema.sql
```

Verificar tablas:

```bash
docker exec -it techstore_db psql -U postgres -d techstore_db
```

Dentro de PostgreSQL:

```sql
\dt
```

Salir:

```sql
\q
```

---

## Acceso a la aplicación

Frontend:

```txt
http://localhost:5173
```

Backend:

```txt
http://localhost:3000
```

Prueba de conexión con base de datos:

```txt
http://localhost:3000/db-test
```

---

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| ADMIN | admin@techstore.com | Admin123! |
| GERENTE | gerente_lima@techstore.com | Gerente123! |
| EMPLEADO | empleado_lima@techstore.com | Empleado123! |
| AUDITOR | auditor@techstore.com | Auditor123! |

---

## Insertar usuarios de prueba desde PostgreSQL

Entrar a PostgreSQL:

```bash
docker exec -it techstore_db psql -U postgres -d techstore_db
```

Ejecutar:

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO usuarios 
(email, password_hash, nombre_completo, tienda_id, mfa_habilitado, activo)
VALUES
('gerente_lima@techstore.com', crypt('Gerente123!', gen_salt('bf')), 'Gerente Lima', 1, true, true),
('empleado_lima@techstore.com', crypt('Empleado123!', gen_salt('bf')), 'Empleado Lima', 1, true, true),
('auditor@techstore.com', crypt('Auditor123!', gen_salt('bf')), 'Auditor General', 1, true, true)
ON CONFLICT (email) DO NOTHING;

INSERT INTO usuario_roles (usuario_id, rol_id, asignado_por)
SELECT u.id, r.id, 1
FROM usuarios u, roles r
WHERE u.email = 'gerente_lima@techstore.com'
AND r.nombre = 'GERENTE'
AND NOT EXISTS (
  SELECT 1 FROM usuario_roles ur
  WHERE ur.usuario_id = u.id AND ur.rol_id = r.id
);

INSERT INTO usuario_roles (usuario_id, rol_id, asignado_por)
SELECT u.id, r.id, 1
FROM usuarios u, roles r
WHERE u.email = 'empleado_lima@techstore.com'
AND r.nombre = 'EMPLEADO'
AND NOT EXISTS (
  SELECT 1 FROM usuario_roles ur
  WHERE ur.usuario_id = u.id AND ur.rol_id = r.id
);

INSERT INTO usuario_roles (usuario_id, rol_id, asignado_por)
SELECT u.id, r.id, 1
FROM usuarios u, roles r
WHERE u.email = 'auditor@techstore.com'
AND r.nombre = 'AUDITOR'
AND NOT EXISTS (
  SELECT 1 FROM usuario_roles ur
  WHERE ur.usuario_id = u.id AND ur.rol_id = r.id
);
```

Salir:

```sql
\q
```

---

## Endpoints principales

### Autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Iniciar sesión |
| POST | `/api/auth/verify-mfa` | Verificar código MFA |
| GET | `/api/auth/profile` | Ver perfil autenticado |

### Roles

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/roles` | Listar roles |
| POST | `/api/roles` | Crear rol |
| PUT | `/api/roles/:id` | Actualizar rol |
| DELETE | `/api/roles/:id` | Eliminar rol |

### Usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/users` | Listar usuarios |
| POST | `/api/users` | Crear usuario |
| PUT | `/api/users/:id` | Actualizar usuario |
| DELETE | `/api/users/:id` | Desactivar usuario |
| POST | `/api/users/asignar-rol` | Asignar rol |

### Productos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/products` | Listar productos |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products/:id` | Actualizar producto |
| DELETE | `/api/products/:id` | Eliminar producto |

### Logs

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/logs` | Listar logs del sistema |

---

## Flujo de autenticación

1. El usuario ingresa email y contraseña.
2. El sistema valida las credenciales.
3. Si son correctas, genera un código MFA.
4. El usuario ingresa el código MFA.
5. Si el código es válido, el sistema genera un token JWT.
6. El token se usa para acceder a rutas protegidas.

---

## Nota sobre MFA

El sistema genera un código MFA de 6 dígitos y lo muestra como `codigo_prueba` para facilitar las pruebas del proyecto.

En una versión de producción, este código debería enviarse por correo electrónico o generarse mediante una aplicación TOTP como Google Authenticator.

---

## Pruebas recomendadas

### Prueba 1: Login con MFA

Usuario:

```txt
admin@techstore.com
```

Contraseña:

```txt
Admin123!
```

Resultado esperado:

```txt
El sistema solicita código MFA y luego permite el acceso.
```

---

### Prueba 2: RBAC

Entrar como EMPLEADO e intentar crear un rol.

Resultado esperado:

```txt
No tienes permisos para realizar esta acción.
```

---

### Prueba 3: ABAC con GERENTE

Entrar como GERENTE e intentar modificar la categoría de un producto.

Resultado esperado:

```txt
Gerente no puede modificar la categoría.
```

---

### Prueba 4: ABAC con EMPLEADO

Entrar como EMPLEADO e intentar eliminar un producto.

Resultado esperado:

```txt
Empleado no puede eliminar productos.
```

---

### Prueba 5: AUDITOR

Entrar como AUDITOR e intentar crear un producto.

Resultado esperado:

```txt
Auditor no puede crear productos.
```

---

## Comandos útiles

Levantar contenedores:

```bash
docker compose up -d --build
```

Detener contenedores:

```bash
docker compose down
```

Reiniciar backend:

```bash
docker compose restart backend
```

Reiniciar frontend:

```bash
docker compose restart frontend
```

Ver logs del backend:

```bash
docker logs --tail 50 techstore_backend
```

Ver logs del frontend:

```bash
docker logs --tail 50 techstore_frontend
```

Entrar a PostgreSQL:

```bash
docker exec -it techstore_db psql -U postgres -d techstore_db
```

---

## Estado del proyecto

El sistema implementa:

- Autenticación con JWT
- MFA simulado por código
- Control RBAC
- Control ABAC
- CRUD de roles
- CRUD de usuarios
- CRUD de productos
- Logs de acciones de productos
- Frontend con React
- Despliegue local con Docker

---

## Autor

Proyecto desarrollado por Carlos Ruiz.