import express from "express";

import {
  listarRoles,
  crearRol,
  actualizarRol,
  eliminarRol
} from "../controllers/roles.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rbac.middleware.js";

const router = express.Router();

router.get("/", verificarToken, listarRoles);

router.post("/", verificarToken, verificarRol("ADMIN"), crearRol);

router.put("/:id", verificarToken, verificarRol("ADMIN"), actualizarRol);

router.delete("/:id", verificarToken, verificarRol("ADMIN"), eliminarRol);

export default router;