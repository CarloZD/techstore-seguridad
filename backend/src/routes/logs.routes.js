import express from "express";
import { listarLogs } from "../controllers/logs.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { verificarRol } from "../middlewares/rbac.middleware.js";

const router = express.Router();

router.get("/", verificarToken, verificarRol("ADMIN", "AUDITOR"), listarLogs);

export default router;