import { vi } from 'vitest';
import { clienteApi } from './clienteApi';
import { obtenerInventarioProductoApi, reponerInventarioApi, ajustarInventarioApi } from './inventarioApi';

vi.mock('./clienteApi', () => ({ clienteApi: { get: vi.fn(), post: vi.fn(), put: vi.fn() } }));

it('envía operaciones de inventario a la API y devuelve sus respuestas', async () => {
  const respuesta = { id: '5KG', total: 30, comprometido: 2, disponible: 28 };
  clienteApi.get.mockResolvedValue({ data: respuesta });
  clienteApi.post.mockResolvedValue({ data: respuesta });
  clienteApi.put.mockResolvedValue({ data: respuesta });

  expect(await obtenerInventarioProductoApi('5KG')).toEqual(respuesta);
  expect(await reponerInventarioApi('5KG', '3')).toEqual(respuesta);
  expect(clienteApi.post).toHaveBeenCalledWith('/inventario/5KG/reposiciones', { cantidad: 3 });
  expect(await ajustarInventarioApi('5KG', '30', '  Conteo  ')).toEqual(respuesta);
  expect(clienteApi.put).toHaveBeenCalledWith('/inventario/5KG/stock-fisico', {
    stockFisico: 30, motivo: 'Conteo',
  });
});

it('propaga errores del servidor para que el panel los muestre', async () => {
  const error = new Error('Stock comprometido');
  clienteApi.put.mockRejectedValue(error);
  await expect(ajustarInventarioApi('5KG', 1, 'Conteo')).rejects.toBe(error);
});
