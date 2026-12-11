import { clienteApi } from './clienteApi';
import { ROLES } from '../constantes';

export async function obtenerIndicadoresApi() { const { data } = await clienteApi.get('/admin/indicadores'); return data; }
export async function obtenerUsuariosApi() {
  const { data } = await clienteApi.get('/admin/usuarios');
  const roles = { CLIENTE: ROLES.CLIENTE, OPERADOR: ROLES.OPERADOR, ADMINISTRADOR: ROLES.ADMIN };
  return data.map(u => ({ ...u, rol: roles[u.rol] ?? u.rol }));
}
export async function crearUsuarioApi(datos) {
  const { data } = await clienteApi.post('/admin/usuarios', {
    usuario: datos.usuario.trim(), nombre: datos.nombre.trim(), password: datos.password, rol: datos.rol,
  });
  return data;
}
export async function editarUsuarioApi(id, nombre) {
  const { data } = await clienteApi.put(`/admin/usuarios/${id}`, { nombre: nombre.trim() });
  return data;
}
export async function cambiarRolUsuarioApi(id, rol) {
  const { data } = await clienteApi.patch(`/admin/usuarios/${id}/rol`, { rol });
  return data;
}
export async function cambiarActividadUsuarioApi(id, activo) {
  const { data } = await clienteApi.patch(`/admin/usuarios/${id}/actividad`, { activo });
  return data;
}
export async function obtenerProductosAdminApi() {
  const { data } = await clienteApi.get('/admin/productos');
  return data.map(p => ({ ...p, precio: Number(p.precio) }));
}
export async function guardarProductoApi(datos, id = null) {
  const limpio = { nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim(), precio: Number(datos.precio) };
  if (id) { const { data } = await clienteApi.put(`/admin/productos/${id}`, limpio); return data; }
  const { data } = await clienteApi.post('/admin/productos', { ...limpio, id: datos.id, stock: Number(datos.stock) });
  return data;
}
export async function desactivarProductoApi(id) { await clienteApi.delete(`/admin/productos/${id}`); }
export function adaptarIndicadores(d) {
  return {
    'Productos activos': d.productosActivos,
    'Clientes registrados': d.clientesRegistrados,
    'Pedidos pendientes': d.PENDIENTE,
    'Pedidos en camino': d.EN_CAMINO,
    'Pedidos entregados': d.ENTREGADO,
    'Pedidos cancelados': d.CANCELADO,
    'Stock disponible': d.stockDisponible,
    'Monto de pedidos entregados': Number(d.montoPedidosEntregados),
  };
}
