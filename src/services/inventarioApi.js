import { clienteApi } from './clienteApi';

export async function obtenerInventarioApi() {
  const { data } = await clienteApi.get('/inventario');
  return data.map(p => ({ id: p.id, nombre: p.nombre, total: p.total, pendiente: p.comprometido, disponible: p.disponible }));
}

export async function obtenerMovimientosInventarioApi() {
  const { data } = await clienteApi.get('/inventario/movimientos');
  return data;
}

export async function obtenerInventarioProductoApi(id) {
  const { data } = await clienteApi.get(`/inventario/${encodeURIComponent(id)}`);
  return data;
}

export async function reponerInventarioApi(id, cantidad) {
  const { data } = await clienteApi.post(`/inventario/${encodeURIComponent(id)}/reposiciones`, { cantidad: Number(cantidad) });
  return data;
}

export async function ajustarInventarioApi(id, stockFisico, motivo) {
  const { data } = await clienteApi.put(`/inventario/${encodeURIComponent(id)}/stock-fisico`, {
    stockFisico: Number(stockFisico), motivo: motivo.trim(),
  });
  return data;
}
