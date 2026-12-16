import { vi } from 'vitest';
import { clienteApi } from './clienteApi';
import { obtenerCatalogoPublico, obtenerProductoCompra } from './productosServicio';

vi.mock('./clienteApi', () => ({ clienteApi: { get: vi.fn() } }));

it('utiliza solo la respuesta pública del servidor, sin productos locales', async () => {
  clienteApi.get.mockResolvedValue({ data: [
    { id: 'NUEVO', nombre: 'Gas nuevo', descripcion: 'Gas', precio: '9000', activo: true },
  ] });
  expect((await obtenerCatalogoPublico()).map(producto => producto.id)).toEqual(['NUEVO']);
  expect(obtenerProductoCompra('NUEVO').precio).toBe(9000);
  expect(obtenerProductoCompra('5KG')).toBeUndefined();
  expect(localStorage.length).toBe(0);
});

it('rechaza una respuesta inválida sin generar productos ficticios', async () => {
  clienteApi.get.mockResolvedValue({ data: {} });
  await expect(obtenerCatalogoPublico()).rejects.toThrow('catálogo');
});
