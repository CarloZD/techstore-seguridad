import bcrypt from "bcrypt";
import { pool } from "../config/db.js";
import { validarPassword } from "../utils/password.utils.js";

export const listarUsuarios = (req, res) => {
  pool.query(
    `SELECT 
      u.id,
      u.email,
      u.nombre_completo,
      u.tienda_id,
      t.nombre AS tienda,
      u.mfa_habilitado,
      u.activo,
      u.bloqueado,
      u.fecha_creacion,
      COALESCE(json_agg(r.nombre) FILTER (WHERE r.nombre IS NOT NULL), '[]') AS roles
     FROM usuarios u
     LEFT JOIN tiendas t ON u.tienda_id = t.id
     LEFT JOIN usuario_roles ur ON u.id = ur.usuario_id
     LEFT JOIN roles r ON ur.rol_id = r.id
     GROUP BY u.id, t.nombre
     ORDER BY u.id`
  )
    .then(result => {
      res.json(result.rows);
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al listar usuarios",
        error: error.message
      });
    });
};

export const crearUsuario = (req, res) => {
  const {
    email,
    password,
    nombre_completo,
    tienda_id,
    rol_id
  } = req.body;

  let usuarioCreado = null;

  if (!email || !password || !nombre_completo || !tienda_id || !rol_id) {
    return res.status(400).json({
      message: "Todos los campos son obligatorios"
    });
  }

  if (!validarPassword(password)) {
    return res.status(400).json({
      message: "La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial"
    });
  }

  pool.query("SELECT id FROM usuarios WHERE email = $1", [email])
    .then(result => {
      if (result.rows.length > 0) {
        res.status(400).json({
          message: "El email ya está registrado"
        });
        return null;
      }

      return bcrypt.hash(password, 10);
    })
    .then(passwordHash => {
      if (!passwordHash) return null;

      return pool.query(
        `INSERT INTO usuarios
        (email, password_hash, nombre_completo, tienda_id)
        VALUES ($1, $2, $3, $4)
        RETURNING id, email, nombre_completo, tienda_id, activo`,
        [email, passwordHash, nombre_completo, tienda_id]
      );
    })
    .then(result => {
      if (!result) return null;

      usuarioCreado = result.rows[0];

      return pool.query(
        `INSERT INTO usuario_roles
        (usuario_id, rol_id, asignado_por)
        VALUES ($1, $2, $3)`,
        [usuarioCreado.id, rol_id, req.usuario.id]
      );
    })
    .then(result => {
      if (!result) return;

      res.status(201).json({
        message: "Usuario creado correctamente",
        usuario: usuarioCreado
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al crear usuario",
        error: error.message
      });
    });
};

export const actualizarUsuario = (req, res) => {
  const { id } = req.params;

  const {
    nombre_completo,
    tienda_id,
    activo,
    mfa_habilitado,
    password
  } = req.body;

  let usuarioActual = null;

  pool.query("SELECT * FROM usuarios WHERE id = $1", [id])
    .then(result => {
      if (result.rows.length === 0) {
        res.status(404).json({
          message: "Usuario no encontrado"
        });
        return null;
      }

      usuarioActual = result.rows[0];

      if (password) {
        if (!validarPassword(password)) {
          res.status(400).json({
            message: "La contraseña debe tener mínimo 8 caracteres, una mayúscula, un número y un carácter especial"
          });
          return null;
        }

        return bcrypt.hash(password, 10);
      }

      return usuarioActual.password_hash;
    })
    .then(passwordHash => {
      if (!passwordHash) return null;

      const nuevoNombre = nombre_completo !== undefined
        ? nombre_completo
        : usuarioActual.nombre_completo;

      const nuevaTienda = tienda_id !== undefined
        ? tienda_id
        : usuarioActual.tienda_id;

      const nuevoActivo = activo !== undefined
        ? activo
        : usuarioActual.activo;

      const nuevoMfa = mfa_habilitado !== undefined
        ? mfa_habilitado
        : usuarioActual.mfa_habilitado;

      return pool.query(
        `UPDATE usuarios
         SET nombre_completo = $1,
             tienda_id = $2,
             activo = $3,
             mfa_habilitado = $4,
             password_hash = $5
         WHERE id = $6
         RETURNING id, email, nombre_completo, tienda_id, activo, mfa_habilitado`,
        [
          nuevoNombre,
          nuevaTienda,
          nuevoActivo,
          nuevoMfa,
          passwordHash,
          id
        ]
      );
    })
    .then(result => {
      if (!result) return;

      res.json({
        message: "Usuario actualizado correctamente",
        usuario: result.rows[0]
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al actualizar usuario",
        error: error.message
      });
    });
};

export const eliminarUsuario = (req, res) => {
  const { id } = req.params;

  if (Number(id) === Number(req.usuario.id)) {
    return res.status(400).json({
      message: "No puedes desactivar tu propio usuario"
    });
  }

  pool.query(
    `UPDATE usuarios
     SET activo = false
     WHERE id = $1
     RETURNING id, email, nombre_completo, activo`,
    [id]
  )
    .then(result => {
      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Usuario no encontrado"
        });
      }

      res.json({
        message: "Usuario desactivado correctamente",
        usuario: result.rows[0]
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al desactivar usuario",
        error: error.message
      });
    });
};

export const asignarRol = (req, res) => {
  const { usuario_id, rol_id } = req.body;

  if (!usuario_id || !rol_id) {
    return res.status(400).json({
      message: "usuario_id y rol_id son obligatorios"
    });
  }

  pool.query("SELECT id FROM usuarios WHERE id = $1", [usuario_id])
    .then(result => {
      if (result.rows.length === 0) {
        res.status(404).json({
          message: "Usuario no encontrado"
        });
        return null;
      }

      return pool.query("SELECT id FROM roles WHERE id = $1", [rol_id]);
    })
    .then(result => {
      if (!result) return null;

      if (result.rows.length === 0) {
        res.status(404).json({
          message: "Rol no encontrado"
        });
        return null;
      }

      return pool.query(
        `SELECT id FROM usuario_roles
         WHERE usuario_id = $1 AND rol_id = $2`,
        [usuario_id, rol_id]
      );
    })
    .then(result => {
      if (!result) return null;

      if (result.rows.length > 0) {
        res.status(400).json({
          message: "El usuario ya tiene ese rol asignado"
        });
        return null;
      }

      return pool.query(
        `INSERT INTO usuario_roles
        (usuario_id, rol_id, asignado_por)
        VALUES ($1, $2, $3)
        RETURNING *`,
        [usuario_id, rol_id, req.usuario.id]
      );
    })
    .then(result => {
      if (!result) return;

      res.status(201).json({
        message: "Rol asignado correctamente",
        asignacion: result.rows[0]
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al asignar rol",
        error: error.message
      });
    });
};