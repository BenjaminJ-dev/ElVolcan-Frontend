import { clienteApi } from './clienteApi';
import { ESTADOS, MAX_CANTIDAD } from '../constantes';

const estados = {
  PENDIENTE: ESTADOS.PENDIENTE,
  EN_CAMINO: ESTADOS.EN_CAMINO,
  ENTREGADO: ESTADOS.ENTREGADO,
  CANCELADO: ESTADOS.CANCELADO,
};

export function adaptarPedido(datos) {
  return {
    id: datos.id,
    usuario: datos.usuario,
    nombre: datos.nombre,
    telefono: datos.telefono,
    direccion: datos.direccion,
    estado: estados[datos.estado],
    fecha: new Date(datos.fecha).toLocaleString('es-CL'),
    items: datos.items.map(item => ({
      id: item.id,
      cilindro: item.cilindro,
      nombre: item.nombre,
      cantidad: item.cantidad,
      precioUnitario: Number(item.precioUnitario),
      cancelado: item.cancelado,
    })),
  };
}

export async function crearPedidoApi({ nombre, telefono, direccion, items }) {
  const cantidadTotal = items.reduce((total, item) => total + item.cantidad, 0);
  const cantidadInvalida = items.some(item => !Number.isInteger(item.cantidad) || item.cantidad < 1);
  if (!items.length || cantidadTotal > MAX_CANTIDAD || cantidadInvalida) {
    throw new Error('Selecciona entre uno y cuatro cilindros.');
  }
  const { data } = await clienteApi.post('/pedidos', {
    nombre,
    telefono,
    direccion,
    items: items.map(item => ({
      productoId: item.cilindro,
      cantidad: item.cantidad,
      precioEsperado: item.precioUnitario,
    })),
  });
  return adaptarPedido(data);
}

export async function obtenerMisPedidosApi() {
  const { data } = await clienteApi.get('/mis-pedidos');
  return data.map(adaptarPedido);
}

export async function obtenerPedidosGestionApi(filtros = {}) {
  const estadosTecnicos = {
    [ESTADOS.PENDIENTE]: 'PENDIENTE',
    [ESTADOS.EN_CAMINO]: 'EN_CAMINO',
    [ESTADOS.ENTREGADO]: 'ENTREGADO',
    [ESTADOS.CANCELADO]: 'CANCELADO',
  };
  const params = {};
  if (filtros.estado) {
    params.estado = estadosTecnicos[filtros.estado] ?? filtros.estado;
  }
  if (filtros.id) {
    params.id = filtros.id;
  }
  if (filtros.cliente?.trim()) {
    params.cliente = filtros.cliente.trim();
  }
  const respuesta = Object.keys(params).length
    ? await clienteApi.get('/pedidos', { params })
    : await clienteApi.get('/pedidos');
  const { data } = respuesta;
  return data.map(adaptarPedido);
}
export async function avanzarPedidoApi(id, estado) {
  const tecnicos = { [ESTADOS.EN_CAMINO]: 'EN_CAMINO', [ESTADOS.ENTREGADO]: 'ENTREGADO' };
  if (!tecnicos[estado]) {
    throw new Error('Transición de pedido no válida.');
  }
  const { data } = await clienteApi.patch(`/pedidos/${id}/estado`, { estado: tecnicos[estado] });
  return adaptarPedido(data);
}
export async function obtenerDetallePedidoApi(id) {
  const { data } = await clienteApi.get(`/pedidos/${id}`);
  return adaptarPedido(data);
}

export async function cancelarPedidoApi(id) {
  const { data } = await clienteApi.patch(`/pedidos/${id}/cancelacion`);
  return adaptarPedido(data);
}

export async function cancelarDetalleApi(id, detalleId) {
  const { data } = await clienteApi.patch(`/pedidos/${id}/detalles/${detalleId}/cancelacion`);
  return adaptarPedido(data);
}

export function mensajeErrorPedido(error) {
  if (!error.response) {
    return error.message && !error.isAxiosError
      ? error.message
      : 'No se pudo conectar con el servidor. El carrito sigue intacto.';
  }
  if (error.response.status === 401) {
    return 'Tu sesión expiró. Inicia sesión nuevamente; el carrito sigue intacto.';
  }
  if (error.response.status === 403) {
    return 'No tienes permiso para realizar esta acción.';
  }
  const codigo = error.response.data?.code;
  if (codigo === 'SIN_STOCK') {
    return error.response.data.detail || 'No hay stock suficiente. Ajusta tu carrito.';
  }
  if (codigo === 'PRECIO_CAMBIADO') {
    return 'El precio cambió. Revisa el carrito y confirma nuevamente.';
  }
  return error.response.data?.detail || 'No se pudo completar la operación. Inténtalo nuevamente.';
}
