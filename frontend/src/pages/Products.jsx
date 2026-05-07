import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Products() {
  const navigate = useNavigate();

  const [productos, setProductos] = useState([]);
  const [mensaje, setMensaje] = useState("");

  const [idEditando, setIdEditando] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    categoria: "",
    tienda_id: 1,
    es_premium: false
  });

  const cargarProductos = () => {
    api.get("/products")
      .then(response => {
        setProductos(response.data);
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al cargar productos"
        );
      });
  };

  useEffect(() => {
    cargarProductos();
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
      nombre: "",
      descripcion: "",
      precio: "",
      stock: "",
      categoria: "",
      tienda_id: 1,
      es_premium: false
    });
  };

  const guardarProducto = (e) => {
    e.preventDefault();

    const datos = {
      nombre: form.nombre,
      descripcion: form.descripcion,
      precio: Number(form.precio),
      stock: Number(form.stock),
      categoria: form.categoria,
      tienda_id: Number(form.tienda_id),
      es_premium: form.es_premium
    };

    if (idEditando) {
      api.put(`/products/${idEditando}`, datos)
        .then(response => {
          setMensaje(response.data.message);
          limpiarFormulario();
          cargarProductos();
        })
        .catch(error => {
          setMensaje(
            error.response?.data?.message ||
            error.message ||
            "Error al actualizar producto"
          );
        });
    } else {
      api.post("/products", datos)
        .then(response => {
          setMensaje(response.data.message);
          limpiarFormulario();
          cargarProductos();
        })
        .catch(error => {
          setMensaje(
            error.response?.data?.message ||
            error.message ||
            "Error al crear producto"
          );
        });
    }
  };

  const editarProducto = (producto) => {
    setIdEditando(producto.id);

    setForm({
      nombre: producto.nombre,
      descripcion: producto.descripcion,
      precio: producto.precio,
      stock: producto.stock,
      categoria: producto.categoria,
      tienda_id: producto.tienda_id,
      es_premium: producto.es_premium
    });

    setMensaje("");
  };

  const eliminarProducto = (id) => {
    const confirmar = window.confirm("¿Seguro que deseas eliminar este producto?");

    if (!confirmar) return;

    api.delete(`/products/${id}`)
      .then(response => {
        setMensaje(response.data.message);
        cargarProductos();
      })
      .catch(error => {
        setMensaje(
          error.response?.data?.message ||
          error.message ||
          "Error al eliminar producto"
        );
      });
  };

  return (
    <div className="page">
      <div className="panel">
        <button className="secondary" onClick={() => navigate("/dashboard")}>
          Volver al panel
        </button>

        <h1>Gestión de Productos</h1>

        {mensaje && <p className="info">{mensaje}</p>}

        <form onSubmit={guardarProducto} className="product-form">
          <input
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={form.nombre}
            onChange={manejarCambio}
          />

          <input
            type="text"
            name="descripcion"
            placeholder="Descripción"
            value={form.descripcion}
            onChange={manejarCambio}
          />

          <input
            type="number"
            name="precio"
            placeholder="Precio"
            value={form.precio}
            onChange={manejarCambio}
          />

          <input
            type="number"
            name="stock"
            placeholder="Stock"
            value={form.stock}
            onChange={manejarCambio}
          />

          <input
            type="text"
            name="categoria"
            placeholder="Categoría"
            value={form.categoria}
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

          <label className="check">
            <input
              type="checkbox"
              name="es_premium"
              checked={form.es_premium}
              onChange={manejarCambio}
            />
            Producto premium
          </label>

          <button type="submit">
            {idEditando ? "Actualizar producto" : "Crear producto"}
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
              <th>Producto</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Categoría</th>
              <th>Tienda</th>
              <th>Premium</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {productos.map(producto => (
              <tr key={producto.id}>
                <td>{producto.id}</td>
                <td>{producto.nombre}</td>
                <td>S/ {Number(producto.precio).toFixed(2)}</td>
                <td>{producto.stock}</td>
                <td>{producto.categoria}</td>
                <td>{producto.tienda}</td>
                <td>{producto.es_premium ? "Sí" : "No"}</td>
                <td>
                  <button
                    className="small"
                    onClick={() => editarProducto(producto)}
                  >
                    Editar
                  </button>

                  <button
                    className="small danger"
                    onClick={() => eliminarProducto(producto.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {productos.length === 0 && (
          <p>No hay productos registrados.</p>
        )}
      </div>
    </div>
  );
}

export default Products;