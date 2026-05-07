import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Logs() {
  const navigate = useNavigate();

  const [logs, setLogs] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const cargarLogs = () => {
    api.get("/logs")
      .then(response => {
        setLogs(response.data);
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al cargar logs"
        );
      });
  };

  useEffect(() => {
    cargarLogs();
  }, []);

  return (
    <div className="page">
      <div className="panel">
        <button className="secondary" onClick={() => navigate("/dashboard")}>
          Volver al panel
        </button>

        <h1>Logs del Sistema</h1>

        {mensaje && <p className="info">{mensaje}</p>}

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Acción</th>
              <th>Tabla</th>
              <th>Registro</th>
              <th>Descripción</th>
              <th>Fecha</th>
            </tr>
          </thead>

          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td>{log.id}</td>
                <td>{log.email || "Sin usuario"}</td>
                <td>{log.accion}</td>
                <td>{log.tabla_afectada}</td>
                <td>{log.registro_id}</td>
                <td>{log.descripcion}</td>
                <td>{new Date(log.fecha_creacion).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {logs.length === 0 && !mensaje && (
          <p>No hay logs registrados todavía.</p>
        )}
      </div>
    </div>
  );
}

export default Logs;