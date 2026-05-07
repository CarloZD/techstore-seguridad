import { pool } from "../config/db.js";

export const listarLogs = (req, res) => {
  pool.query(
    `SELECT 
      l.id,
      l.usuario_id,
      u.email,
      u.nombre_completo,
      l.accion,
      l.tabla_afectada,
      l.registro_id,
      l.descripcion,
      l.fecha_creacion
     FROM logs_acciones l
     LEFT JOIN usuarios u ON l.usuario_id = u.id
     ORDER BY l.fecha_creacion DESC`
  )
    .then(result => {
      res.json(result.rows);
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al listar logs",
        error: error.message
      });
    });
};