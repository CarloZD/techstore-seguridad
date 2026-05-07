import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Roles() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [idEditando, setIdEditando] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: ""
  });

  const cargarRoles = () => {
    api.get("/roles")
      .then(response => {
        setRoles(response.data);
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al cargar roles"
        );
      });
  };

  useEffect(() => {
    cargarRoles();
  }, []);

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value
    });
  };

  const limpiarFormulario = () => {
    setIdEditando(null);

    setForm({
      nombre: "",
      descripcion: ""
    });
  };

  const guardarRol = (e) => {
    e.preventDefault();

    const datos = {
      nombre: form.nombre,
      descripcion: form.descripcion
    };

    if (idEditando) {
      api.put(`/roles/${idEditando}`, datos)
        .then(response => {
          setMensaje(response.data.message);
          limpiarFormulario();
          cargarRoles();
        })
        .catch(error => {
          setMensaje(
            error.response?.data?.message ||
            error.message ||
            "Error al actualizar rol"
          );
        });
    } else {
      api.post("/roles", datos)
        .then(response => {
          setMensaje(response.data.message);
          limpiarFormulario();
          cargarRoles();
        })
        .catch(error => {
          setMensaje(
            error.response?.data?.message ||
            error.message ||
            "Error al crear rol"
          );
        });
    }
  };

  const editarRol = (rol) => {
    setIdEditando(rol.id);

    setForm({
      nombre: rol.nombre,
      descripcion: rol.descripcion
    });

    setMensaje("");
  };

  const eliminarRol = (id) => {
    const confirmar = window.confirm("¿Seguro que deseas eliminar este rol?");

    if (!confirmar) return;

    api.delete(`/roles/${id}`)
      .then(response => {
        setMensaje(response.data.message);
        cargarRoles();
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al eliminar rol"
        );
      });
  };

  return (
    <div className="page">
      <div className="panel">
        <button className="secondary" onClick={() => navigate("/dashboard")}>
          Volver al panel
        </button>

        <h1>Gestión de Roles</h1>

        {mensaje && <p className="info">{mensaje}</p>}

        <form onSubmit={guardarRol} className="role-form">
          <input
            type="text"
            name="nombre"
            placeholder="Nombre del rol"
            value={form.nombre}
            onChange={manejarCambio}
          />

          <input
            type="text"
            name="descripcion"
            placeholder="Descripción del rol"
            value={form.descripcion}
            onChange={manejarCambio}
          />

          <button type="submit">
            {idEditando ? "Actualizar rol" : "Crear rol"}
          </button>

          {idEditando && (
            <button type="button" className="secondary" onClick={limpiarFormulario}>
              Cancelar edición
            </button>
          )}
        </form>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Descripción</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {roles.map(rol => (
              <tr key={rol.id}>
                <td>{rol.id}</td>
                <td>{rol.nombre}</td>
                <td>{rol.descripcion}</td>
                <td>
                  <button
                    className="small"
                    onClick={() => editarRol(rol)}
                  >
                    Editar
                  </button>

                  <button
                    className="small danger"
                    onClick={() => eliminarRol(rol.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {roles.length === 0 && (
          <p>No hay roles registrados.</p>
        )}
      </div>
    </div>
  );
}

export default Roles;