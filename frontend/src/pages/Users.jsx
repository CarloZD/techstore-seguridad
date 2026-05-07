import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Users() {
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [idEditando, setIdEditando] = useState(null);

  const [form, setForm] = useState({
    email: "",
    password: "",
    nombre_completo: "",
    tienda_id: 1,
    rol_id: 3,
    activo: true,
    mfa_habilitado: true
  });

  const cargarUsuarios = () => {
    api.get("/users")
      .then(response => {
        setUsuarios(response.data);
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al cargar usuarios"
        );
      });
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const limpiarFormulario = () => {
    setIdEditando(null);

    setForm({
      email: "",
      password: "",
      nombre_completo: "",
      tienda_id: 1,
      rol_id: 3,
      activo: true,
      mfa_habilitado: true
    });
  };

  const guardarUsuario = (e) => {
    e.preventDefault();

    if (idEditando) {
      const datos = {
        nombre_completo: form.nombre_completo,
        tienda_id: Number(form.tienda_id),
        activo: form.activo,
        mfa_habilitado: form.mfa_habilitado
      };

      if (form.password.trim() !== "") {
        datos.password = form.password;
      }

      api.put(`/users/${idEditando}`, datos)
        .then(response => {
          setMensaje(response.data.message);
          limpiarFormulario();
          cargarUsuarios();
        })
        .catch(error => {
          setMensaje(
            error.response?.data?.message ||
            error.message ||
            "Error al actualizar usuario"
          );
        });
    } else {
      const datos = {
        email: form.email,
        password: form.password,
        nombre_completo: form.nombre_completo,
        tienda_id: Number(form.tienda_id),
        rol_id: Number(form.rol_id)
      };

      api.post("/users", datos)
        .then(response => {
          setMensaje(response.data.message);
          limpiarFormulario();
          cargarUsuarios();
        })
        .catch(error => {
          setMensaje(
            error.response?.data?.message ||
            error.message ||
            "Error al crear usuario"
          );
        });
    }
  };

  const editarUsuario = (usuario) => {
    setIdEditando(usuario.id);

    setForm({
      email: usuario.email,
      password: "",
      nombre_completo: usuario.nombre_completo,
      tienda_id: usuario.tienda_id,
      rol_id: 3,
      activo: usuario.activo,
      mfa_habilitado: usuario.mfa_habilitado
    });

    setMensaje("");
  };

  const desactivarUsuario = (id) => {
    const confirmar = window.confirm("¿Seguro que deseas desactivar este usuario?");

    if (!confirmar) return;

    api.delete(`/users/${id}`)
      .then(response => {
        setMensaje(response.data.message);
        cargarUsuarios();
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al desactivar usuario"
        );
      });
  };

  const asignarRol = (usuarioId, rolId) => {
    api.post("/users/asignar-rol", {
      usuario_id: usuarioId,
      rol_id: Number(rolId)
    })
      .then(response => {
        setMensaje(response.data.message);
        cargarUsuarios();
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al asignar rol"
        );
      });
  };

  return (
    <div className="page">
      <div className="panel">
        <button className="secondary" onClick={() => navigate("/dashboard")}>
          Volver al panel
        </button>

        <h1>Gestión de Usuarios</h1>

        {mensaje && <p className="info">{mensaje}</p>}

        <form onSubmit={guardarUsuario} className="user-form">
          {!idEditando && (
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={manejarCambio}
            />
          )}

          <input
            type="text"
            name="nombre_completo"
            placeholder="Nombre completo"
            value={form.nombre_completo}
            onChange={manejarCambio}
          />

          <input
            type="password"
            name="password"
            placeholder={idEditando ? "Nueva contraseña opcional" : "Contraseña"}
            value={form.password}
            onChange={manejarCambio}
          />

          <select
            name="tienda_id"
            value={form.tienda_id}
            onChange={manejarCambio}
          >
            <option value="1">Lima</option>
            <option value="2">Arequipa</option>
            <option value="3">Cusco</option>
          </select>

          {!idEditando && (
            <select
              name="rol_id"
              value={form.rol_id}
              onChange={manejarCambio}
            >
              <option value="1">ADMIN</option>
              <option value="2">GERENTE</option>
              <option value="3">EMPLEADO</option>
              <option value="4">AUDITOR</option>
            </select>
          )}

          {idEditando && (
            <>
              <label className="check">
                <input
                  type="checkbox"
                  name="activo"
                  checked={form.activo}
                  onChange={manejarCambio}
                />
                Usuario activo
              </label>

              <label className="check">
                <input
                  type="checkbox"
                  name="mfa_habilitado"
                  checked={form.mfa_habilitado}
                  onChange={manejarCambio}
                />
                MFA habilitado
              </label>
            </>
          )}

          <button type="submit">
            {idEditando ? "Actualizar usuario" : "Crear usuario"}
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
              <th>Email</th>
              <th>Nombre</th>
              <th>Tienda</th>
              <th>Roles</th>
              <th>Activo</th>
              <th>Bloqueado</th>
              <th>Asignar rol</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map(usuario => (
              <tr key={usuario.id}>
                <td>{usuario.id}</td>
                <td>{usuario.email}</td>
                <td>{usuario.nombre_completo}</td>
                <td>{usuario.tienda || "Sin tienda"}</td>
                <td>{usuario.roles.join(", ")}</td>
                <td>{usuario.activo ? "Sí" : "No"}</td>
                <td>{usuario.bloqueado ? "Sí" : "No"}</td>
                <td>
                  <select
                    onChange={e => asignarRol(usuario.id, e.target.value)}
                    defaultValue=""
                  >
                    <option value="" disabled>Elegir rol</option>
                    <option value="1">ADMIN</option>
                    <option value="2">GERENTE</option>
                    <option value="3">EMPLEADO</option>
                    <option value="4">AUDITOR</option>
                  </select>
                </td>
                <td>
                  <button
                    className="small"
                    onClick={() => editarUsuario(usuario)}
                  >
                    Editar
                  </button>

                  <button
                    className="small danger"
                    onClick={() => desactivarUsuario(usuario.id)}
                  >
                    Desactivar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {usuarios.length === 0 && (
          <p>No hay usuarios registrados.</p>
        )}
      </div>
    </div>
  );
}

export default Users;