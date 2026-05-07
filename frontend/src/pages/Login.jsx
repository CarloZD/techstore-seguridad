import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("admin@techstore.com");
  const [password, setPassword] = useState("Admin123!");
  const [mensaje, setMensaje] = useState("");

  const iniciarSesion = (e) => {
    e.preventDefault();

    api.post("/auth/login", {
      email,
      password
    })
      .then(response => {
        localStorage.setItem("usuario_id", response.data.usuario_id);
        localStorage.setItem("codigo_prueba", response.data.codigo_prueba);

        navigate("/verify-mfa");
      })
      .catch(error => {
        setMensaje(error.response?.data?.message || "Error al iniciar sesión");
      });
  };

  return (
    <div className="container">
      <div className="card">
        <h1>TechStore</h1>
        <h2>Iniciar sesión</h2>

        <form onSubmit={iniciarSesion}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <button type="submit">Ingresar</button>
        </form>

        {mensaje && <p className="error">{mensaje}</p>}
      </div>
    </div>
  );
}

export default Login;