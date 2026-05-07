import { pool } from "../config/db.js";

export const listarRoles = (req, res) => {
  pool.query("SELECT * FROM roles ORDER BY id")
    .then(result => {
      res.json(result.rows);
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al listar roles",
        error: error.message
      });
    });
};

export const crearRol = (req, res) => {
  const { nombre, descripcion } = req.body;

  if (!nombre || !descripcion) {
    return res.status(400).json({
      message: "Nombre y descripción son obligatorios"
    });
  }

  pool.query(
    `INSERT INTO roles (nombre, descripcion)
     VALUES ($1, $2)
     RETURNING *`,
    [nombre.toUpperCase(), descripcion]
  )
    .then(result => {
      res.status(201).json({
        message: "Rol creado correctamente",
        rol: result.rows[0]
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al crear rol",
        error: error.message
      });
    });
};

export const actualizarRol = (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion } = req.body;

  if (!nombre || !descripcion) {
    return res.status(400).json({
      message: "Nombre y descripción son obligatorios"
    });
  }

  pool.query(
    `UPDATE roles
     SET nombre = $1,
         descripcion = $2
     WHERE id = $3
     RETURNING *`,
    [nombre.toUpperCase(), descripcion, id]
  )
    .then(result => {
      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Rol no encontrado"
        });
      }

      res.json({
        message: "Rol actualizado correctamente",
        rol: result.rows[0]
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al actualizar rol",
        error: error.message
      });
    });
};

export const eliminarRol = (req, res) => {
  const { id } = req.params;

  pool.query(
    "SELECT id FROM usuario_roles WHERE rol_id = $1 LIMIT 1",
    [id]
  )
    .then(result => {
      if (result.rows.length > 0) {
        res.status(400).json({
          message: "No se puede eliminar el rol porque tiene usuarios asignados"
        });
        return null;
      }

      return pool.query(
        "DELETE FROM roles WHERE id = $1 RETURNING *",
        [id]
      );
    })
    .then(result => {
      if (!result) return;

      if (result.rows.length === 0) {
        return res.status(404).json({
          message: "Rol no encontrado"
        });
      }

      res.json({
        message: "Rol eliminado correctamente",
        rol: result.rows[0]
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al eliminar rol",
        error: error.message
      });
    });
};