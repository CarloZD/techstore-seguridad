import express from "express";
import { register, login, verificarMFA } from "../controllers/auth.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify-mfa", verificarMFA);

router.get("/profile", verificarToken, (req, res) => {
  res.json({
    message: "Acceso permitido a ruta protegida",
    usuario: req.usuario
  });
});

export default router;