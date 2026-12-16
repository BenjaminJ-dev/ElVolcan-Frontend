import { clienteApi } from './clienteApi';

let catalogoPublico = [];

export async function obtenerCatalogoPublico() {
  const { data } = await clienteApi.get('/productos');
  if (!Array.isArray(data)) throw new Error('La respuesta del catálogo no es válida.');
  catalogoPublico = data.filter(producto => producto.activo === true).map(producto => ({
    id: producto.id,
    nombre: producto.nombre,
    descripcion: producto.descripcion,
    precio: Number(producto.precio),
    activo: true,
  }));
  return catalogoPublico;
}

export const obtenerProductoCompra = id => catalogoPublico.find(producto => producto.id === id);
