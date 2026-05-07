import { pool } from "../config/db.js";

export const registrarLog = (
  usuario_id,
  accion,
  tabla_afectada,
  registro_id,
  descripcion
) => {
  return pool.query(
    `INSERT INTO logs_acciones
    (usuario_id, accion, tabla_afectada, registro_id, descripcion)
    VALUES ($1, $2, $3, $4, $5)`,
    [
      usuario_id,
      accion,
      tabla_afectada,
      registro_id,
      descripcion
    ]
  ).catch(error => {
    console.log("Error al registrar log:", error.message);
  });
};