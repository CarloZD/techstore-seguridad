import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  const cerrarSesion = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (!usuario) {
    return (
      <div className="container">
        <div className="card">
          <h2>No hay sesión activa</h2>
          <button onClick={() => navigate("/login")}>Volver al login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card dashboard">
        <h1>Panel TechStore</h1>

        <p><strong>Usuario:</strong> {usuario.nombre_completo}</p>
        <p><strong>Email:</strong> {usuario.email}</p>
        <p><strong>Tienda ID:</strong> {usuario.tienda_id}</p>
        <p><strong>Roles:</strong> {usuario.roles.join(", ")}</p>

        <hr />

        <h3>Módulos del sistema</h3>

        <button onClick={() => navigate("/roles")}>
          Gestión de Roles
        </button>

        <button onClick={() => navigate("/users")}>
        Gestión de Usuarios
        </button>

        <button onClick={() => navigate("/products")}>
        Gestión de Productos
        </button>

        <button onClick={() => navigate("/logs")}>
          Logs del Sistema
        </button>

        <button className="logout" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
        
      </div>
    </div>
  );
}

export default Dashboard;