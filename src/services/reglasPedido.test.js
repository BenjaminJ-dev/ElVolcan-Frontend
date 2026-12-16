import { ESTADOS } from '../constantes';
import { calcularTotalPedido, sePuedeCancelar, siguienteEstado } from './reglasPedido';

it('calcula el total sin ítems cancelados', () => {
  const pedido = { items: [
    { cantidad: 2, precioUnitario: 6000, cancelado: false },
    { cantidad: 1, precioUnitario: 11000, cancelado: true },
  ] };
  expect(calcularTotalPedido(pedido)).toBe(12000);
});

it('permite cancelar solo pedidos pendientes', () => {
  expect(sePuedeCancelar({ estado: ESTADOS.PENDIENTE })).toBe(true);
  expect(sePuedeCancelar({ estado: ESTADOS.EN_CAMINO })).toBe(false);
  expect(sePuedeCancelar({ estado: ESTADOS.ENTREGADO })).toBe(false);
});

it('solo propone las transiciones vigentes', () => {
  expect(siguienteEstado(ESTADOS.PENDIENTE)).toBe(ESTADOS.EN_CAMINO);
  expect(siguienteEstado(ESTADOS.EN_CAMINO)).toBe(ESTADOS.ENTREGADO);
  expect(siguienteEstado(ESTADOS.ENTREGADO)).toBeNull();
  expect(siguienteEstado(ESTADOS.CANCELADO)).toBeNull();
});
