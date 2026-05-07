import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import { pool } from "../config/db.js";
import { validarPassword } from "../utils/password.utils.js";
import { generarCodigoMFA } from "../utils/mfa.utils.js";

dotenv.config();

const generarToken = (usuario, roles) => {
  return jwt.sign(
    {
      id: usuario.id,
      email: usuario.email,
      nombre_completo: usuario.nombre_completo,
      tienda_id: usuario.tienda_id,
      roles
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN
    }
  );
};

export const register = (req, res) => {
  const { email, password, nombre_completo, tienda_id, rol_id } = req.body;

  if (!email || !password || !nombre_completo || !tienda_id) {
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
        return res.status(400).json({
          message: "El email ya está registrado"
        });
      }

      return bcrypt.hash(password, 10)
        .then(passwordHash => {
          return pool.query(
            `INSERT INTO usuarios 
            (email, password_hash, nombre_completo, tienda_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id, email, nombre_completo, tienda_id`,
            [email, passwordHash, nombre_completo, tienda_id]
          );
        })
        .then(result => {
          const usuario = result.rows[0];
          const rolAsignado = rol_id || 3;

          return pool.query(
            `INSERT INTO usuario_roles 
            (usuario_id, rol_id, asignado_por)
            VALUES ($1, $2, NULL)`,
            [usuario.id, rolAsignado]
          ).then(() => {
            res.status(201).json({
              message: "Usuario registrado correctamente",
              usuario
            });
          });
        });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al registrar usuario",
        error: error.message
      });
    });
};

export const login = (req, res) => {
  const { email, password } = req.body;
  let usuarioActual = null;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email y contraseña son obligatorios"
    });
  }

  pool.query("SELECT * FROM usuarios WHERE email = $1", [email])
    .then(result => {
      if (result.rows.length === 0) {
        res.status(401).json({
          message: "Credenciales incorrectas"
        });
        return null;
      }

      usuarioActual = result.rows[0];

      if (usuarioActual.bloqueado) {
        res.status(403).json({
          message: "Usuario bloqueado por demasiados intentos fallidos"
        });
        return null;
      }

      if (!usuarioActual.activo) {
        res.status(403).json({
          message: "Usuario inactivo"
        });
        return null;
      }

      return bcrypt.compare(password, usuarioActual.password_hash);
    })
    .then(passwordValida => {
      if (passwordValida === null) {
        return null;
      }

      if (!passwordValida) {
        const nuevosIntentos = usuarioActual.intentos_fallidos + 1;
        const bloquear = nuevosIntentos >= 5;

        return pool.query(
          `UPDATE usuarios 
           SET intentos_fallidos = $1, bloqueado = $2 
           WHERE id = $3`,
          [nuevosIntentos, bloquear, usuarioActual.id]
        ).then(() => {
          res.status(401).json({
            message: bloquear
              ? "Usuario bloqueado después de 5 intentos fallidos"
              : `Credenciales incorrectas. Intentos fallidos: ${nuevosIntentos}`
          });

          return null;
        });
      }

      return pool.query(
        `UPDATE usuarios 
         SET intentos_fallidos = 0, bloqueado = false 
         WHERE id = $1`,
        [usuarioActual.id]
      );
    })
    .then(result => {
      if (!result) {
        return null;
      }

      const codigo = generarCodigoMFA();

      return pool.query(
        `INSERT INTO mfa_codigos
        (usuario_id, codigo, fecha_expiracion)
        VALUES ($1, $2, NOW() + INTERVAL '5 minutes')
        RETURNING codigo`,
        [usuarioActual.id, codigo]
      );
    })
    .then(result => {
      if (!result) {
        return;
      }

      res.json({
        message: "Credenciales correctas. Código MFA generado",
        mfa_required: true,
        usuario_id: usuarioActual.id,
        codigo_prueba: result.rows[0].codigo
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al iniciar sesión",
        error: error.message
      });
    });
};

export const verificarMFA = (req, res) => {
  const { usuario_id, codigo } = req.body;
  let codigoActual = null;
  let usuarioActual = null;

  if (!usuario_id || !codigo) {
    return res.status(400).json({
      message: "Usuario y código MFA son obligatorios"
    });
  }

  pool.query(
    `SELECT *
     FROM mfa_codigos
     WHERE usuario_id = $1
     AND usado = false
     AND fecha_expiracion > NOW()
     ORDER BY fecha_creacion DESC
     LIMIT 1`,
    [usuario_id]
  )
    .then(result => {
      if (result.rows.length === 0) {
        res.status(400).json({
          message: "Código MFA no encontrado o expirado"
        });
        return null;
      }

      codigoActual = result.rows[0];

      if (codigoActual.intentos >= 3) {
        res.status(403).json({
          message: "Código MFA bloqueado por demasiados intentos"
        });
        return null;
      }

      if (codigoActual.codigo !== codigo) {
        return pool.query(
          `UPDATE mfa_codigos
           SET intentos = intentos + 1
           WHERE id = $1`,
          [codigoActual.id]
        ).then(() => {
          res.status(401).json({
            message: "Código MFA incorrecto"
          });

          return null;
        });
      }

      return pool.query(
        `UPDATE mfa_codigos
         SET usado = true
         WHERE id = $1`,
        [codigoActual.id]
      );
    })
    .then(result => {
      if (!result) return null;

      return pool.query(
        `SELECT id, email, nombre_completo, tienda_id
         FROM usuarios
         WHERE id = $1`,
        [usuario_id]
      );
    })
    .then(result => {
      if (!result) return null;

      if (result.rows.length === 0) {
        res.status(404).json({
          message: "Usuario no encontrado"
        });
        return null;
      }

      usuarioActual = result.rows[0];

      return pool.query(
        `SELECT r.nombre
         FROM roles r
         INNER JOIN usuario_roles ur ON r.id = ur.rol_id
         WHERE ur.usuario_id = $1`,
        [usuario_id]
      );
    })
    .then(result => {
      if (!result) return;

      const roles = result.rows.map(row => row.nombre);
      const token = generarToken(usuarioActual, roles);

      res.json({
        message: "MFA correcto. Acceso concedido",
        token,
        usuario: {
          ...usuarioActual,
          roles
        }
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al verificar MFA",
        error: error.message
      });
    });
};