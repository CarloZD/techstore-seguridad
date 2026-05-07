import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function VerifyMfa() {
  const navigate = useNavigate();

  const usuarioId = localStorage.getItem("usuario_id");
  const codigoPrueba = localStorage.getItem("codigo_prueba");

  const [codigo, setCodigo] = useState(codigoPrueba || "");
  const [mensaje, setMensaje] = useState("");

  const verificarCodigo = (e) => {
    e.preventDefault();

    api.post("/auth/verify-mfa", {
      usuario_id: usuarioId,
      codigo
    })
      .then(response => {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("usuario", JSON.stringify(response.data.usuario));

        localStorage.removeItem("usuario_id");
        localStorage.removeItem("codigo_prueba");

        navigate("/dashboard");
      })
      .catch(error => {
        setMensaje(error.response?.data?.message || "Error al verificar MFA");
      });
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Verificación MFA</h1>

        <p className="info">
          Código de prueba: <strong>{codigoPrueba}</strong>
        </p>

        <form onSubmit={verificarCodigo}>
          <label>Código MFA</label>
          <input
            type="text"
            value={codigo}
            onChange={e => setCodigo(e.target.value)}
            maxLength="6"
          />

          <button type="submit">Verificar</button>
        </form>

        {mensaje && <p className="error">{mensaje}</p>}
      </div>
    </div>
  );
}

export default VerifyMfa;