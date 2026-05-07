import express from "express";

import {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  asignarRol
} from "../controllers/users.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rbac.middleware.js";

const router = express.Router();

router.get("/", verificarToken, verificarRol("ADMIN"), listarUsuarios);

router.post("/", verificarToken, verificarRol("ADMIN"), crearUsuario);

router.put("/:id", verificarToken, verificarRol("ADMIN"), actualizarUsuario);

router.delete("/:id", verificarToken, verificarRol("ADMIN"), eliminarUsuario);

router.post("/asignar-rol", verificarToken, verificarRol("ADMIN"), asignarRol);

export default router;