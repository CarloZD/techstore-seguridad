import rolesRoutes from "./routes/roles.routes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/roles", rolesRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "API TechStore funcionando correctamente"
  });
});

app.get("/db-test", (req, res) => {
  pool.query("SELECT NOW()")
    .then(result => {
      res.json({
        message: "Conexión a PostgreSQL correcta",
        fecha: result.rows[0].now
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al conectar con PostgreSQL",
        error: error.message
      });
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});