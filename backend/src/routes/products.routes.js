import express from "express";

import {
  listarProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} from "../controllers/products.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", verificarToken, listarProductos);

router.post("/", verificarToken, crearProducto);

router.put("/:id", verificarToken, actualizarProducto);

router.delete("/:id", verificarToken, eliminarProducto);

export default router;