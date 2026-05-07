import { pool } from "../config/db.js";
import { registrarLog } from "../utils/log.utils.js";

export const listarProductos = (req, res) => {
  const usuario = req.usuario;
  const roles = usuario.roles;

  let consulta = `
    SELECT 
      p.id,
      p.nombre,
      p.descripcion,
      p.precio,
      p.stock,
      p.categoria,
      p.tienda_id,
      t.nombre AS tienda,
      p.es_premium,
      p.fecha_creacion,
      p.fecha_actualizacion
    FROM productos p
    LEFT JOIN tiendas t ON p.tienda_id = t.id
  `;

  const valores = [];

  if (roles.includes("ADMIN") || roles.includes("AUDITOR")) {
    consulta += " ORDER BY p.id";
  } else if (roles.includes("GERENTE") || roles.includes("EMPLEADO")) {
    consulta += " WHERE p.tienda_id = $1 ORDER BY p.id";
    valores.push(usuario.tienda_id);
  } else {
    return res.status(403).json({
      message: "No tienes permisos para consultar productos"
    });
  }

  pool.query(consulta, valores)
    .then(result => {
      res.json(result.rows);
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al listar productos",
        error: error.message
      });
    });
};

export const crearProducto = (req, res) => {
  const usuario = req.usuario;
  const roles = usuario.roles;

  const {
    nombre,
    descripcion,
    precio,
    stock,
    categoria,
    tienda_id,
    es_premium
  } = req.body;

  if (
    !nombre ||
    !descripcion ||
    precio === undefined ||
    stock === undefined ||
    !categoria ||
    tienda_id === undefined
  ) {
    return res.status(400).json({
      message: "Todos los campos son obligatorios"
    });
  }

  if (roles.includes("AUDITOR")) {
    return res.status(403).json({
      message: "Auditor no puede crear productos"
    });
  }

  if (roles.includes("GERENTE") && !roles.includes("ADMIN")) {
    if (Number(tienda_id) !== Number(usuario.tienda_id)) {
      return res.status(403).json({
        message: "Gerente solo puede crear productos en su tienda"
      });
    }
  }

  if (
    roles.includes("EMPLEADO") &&
    !roles.includes("ADMIN") &&
    !roles.includes("GERENTE")
  ) {
    if (Number(tienda_id) !== Number(usuario.tienda_id)) {
      return res.status(403).json({
        message: "Empleado solo puede crear productos en su tienda"
      });
    }

    if (es_premium === true) {
      return res.status(403).json({
        message: "Empleado no puede crear productos premium"
      });
    }
  }

  pool.query(
    `INSERT INTO productos
    (nombre, descripcion, precio, stock, categoria, tienda_id, es_premium, creado_por)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      nombre,
      descripcion,
      precio,
      stock,
      categoria,
      tienda_id,
      es_premium || false,
      usuario.id
    ]
  )
    .then(result => {
      const producto = result.rows[0];

      return registrarLog(
        usuario.id,
        "CREAR_PRODUCTO",
        "productos",
        producto.id,
        `Creó el producto ${producto.nombre}`
      ).then(() => producto);
    })
    .then(producto => {
      res.status(201).json({
        message: "Producto creado correctamente",
        producto
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al crear producto",
        error: error.message
      });
    });
};

export const actualizarProducto = (req, res) => {
  const usuario = req.usuario;
  const roles = usuario.roles;
  const { id } = req.params;

  const {
    nombre,
    descripcion,
    precio,
    stock,
    categoria,
    tienda_id,
    es_premium
  } = req.body;

  let productoActual = null;

  pool.query("SELECT * FROM productos WHERE id = $1", [id])
    .then(result => {
      if (result.rows.length === 0) {
        res.status(404).json({
          message: "Producto no encontrado"
        });
        return null;
      }

      productoActual = result.rows[0];

      if (roles.includes("ADMIN")) {
        return true;
      }

      if (roles.includes("AUDITOR")) {
        res.status(403).json({
          message: "Auditor no puede actualizar productos"
        });
        return null;
      }

      if (roles.includes("GERENTE")) {
        if (Number(productoActual.tienda_id) !== Number(usuario.tienda_id)) {
          res.status(403).json({
            message: "Gerente solo puede actualizar productos de su tienda"
          });
          return null;
        }

        if (categoria !== undefined) {
          res.status(403).json({
            message: "Gerente no puede modificar la categoría"
          });
          return null;
        }

        if (
          tienda_id !== undefined &&
          Number(tienda_id) !== Number(usuario.tienda_id)
        ) {
          res.status(403).json({
            message: "Gerente no puede mover productos a otra tienda"
          });
          return null;
        }

        return true;
      }

      if (roles.includes("EMPLEADO")) {
        if (Number(productoActual.tienda_id) !== Number(usuario.tienda_id)) {
          res.status(403).json({
            message: "Empleado solo puede actualizar productos de su tienda"
          });
          return null;
        }

        const campos = Object.keys(req.body);

        if (campos.length !== 1 || campos[0] !== "stock") {
          res.status(403).json({
            message: "Empleado solo puede actualizar el stock"
          });
          return null;
        }

        return true;
      }

      res.status(403).json({
        message: "No tienes permisos para actualizar productos"
      });

      return null;
    })
    .then(permiso => {
      if (!permiso) return null;

      const nuevoNombre = nombre !== undefined ? nombre : productoActual.nombre;
      const nuevaDescripcion = descripcion !== undefined ? descripcion : productoActual.descripcion;
      const nuevoPrecio = precio !== undefined ? precio : productoActual.precio;
      const nuevoStock = stock !== undefined ? stock : productoActual.stock;
      const nuevaCategoria = categoria !== undefined ? categoria : productoActual.categoria;
      const nuevaTienda = tienda_id !== undefined ? tienda_id : productoActual.tienda_id;
      const nuevoPremium = es_premium !== undefined ? es_premium : productoActual.es_premium;

      return pool.query(
        `UPDATE productos
         SET nombre = $1,
             descripcion = $2,
             precio = $3,
             stock = $4,
             categoria = $5,
             tienda_id = $6,
             es_premium = $7,
             fecha_actualizacion = CURRENT_TIMESTAMP
         WHERE id = $8
         RETURNING *`,
        [
          nuevoNombre,
          nuevaDescripcion,
          nuevoPrecio,
          nuevoStock,
          nuevaCategoria,
          nuevaTienda,
          nuevoPremium,
          id
        ]
      );
    })
    .then(result => {
      if (!result) return null;

      const producto = result.rows[0];

      return registrarLog(
        usuario.id,
        "ACTUALIZAR_PRODUCTO",
        "productos",
        producto.id,
        `Actualizó el producto ${producto.nombre}`
      ).then(() => producto);
    })
    .then(producto => {
      if (!producto) return;

      res.json({
        message: "Producto actualizado correctamente",
        producto
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al actualizar producto",
        error: error.message
      });
    });
};

export const eliminarProducto = (req, res) => {
  const usuario = req.usuario;
  const roles = usuario.roles;
  const { id } = req.params;

  let productoActual = null;

  pool.query("SELECT * FROM productos WHERE id = $1", [id])
    .then(result => {
      if (result.rows.length === 0) {
        res.status(404).json({
          message: "Producto no encontrado"
        });
        return null;
      }

      productoActual = result.rows[0];

      if (roles.includes("ADMIN")) {
        return true;
      }

      if (roles.includes("AUDITOR")) {
        res.status(403).json({
          message: "Auditor no puede eliminar productos"
        });
        return null;
      }

      if (roles.includes("EMPLEADO")) {
        res.status(403).json({
          message: "Empleado no puede eliminar productos"
        });
        return null;
      }

      if (roles.includes("GERENTE")) {
        if (Number(productoActual.tienda_id) !== Number(usuario.tienda_id)) {
          res.status(403).json({
            message: "Gerente solo puede eliminar productos de su tienda"
          });
          return null;
        }

        if (productoActual.es_premium) {
          res.status(403).json({
            message: "Gerente no puede eliminar productos premium"
          });
          return null;
        }

        return true;
      }

      res.status(403).json({
        message: "No tienes permisos para eliminar productos"
      });

      return null;
    })
    .then(permiso => {
      if (!permiso) return null;

      return pool.query(
        "DELETE FROM productos WHERE id = $1 RETURNING *",
        [id]
      );
    })
    .then(result => {
      if (!result) return null;

      const producto = result.rows[0];

      return registrarLog(
        usuario.id,
        "ELIMINAR_PRODUCTO",
        "productos",
        producto.id,
        `Eliminó el producto ${producto.nombre}`
      ).then(() => producto);
    })
    .then(producto => {
      if (!producto) return;

      res.json({
        message: "Producto eliminado correctamente",
        producto
      });
    })
    .catch(error => {
      res.status(500).json({
        message: "Error al eliminar producto",
        error: error.message
      });
    });
};