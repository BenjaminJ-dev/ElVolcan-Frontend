import { ESTADOS } from '../constantes';

export const sePuedeCancelar = pedido => pedido.estado === ESTADOS.PENDIENTE;

export function siguienteEstado(estado) {
  if (estado === ESTADOS.PENDIENTE) return ESTADOS.EN_CAMINO;
  if (estado === ESTADOS.EN_CAMINO) return ESTADOS.ENTREGADO;
  return null;
}

export function calcularTotalPedido(pedido) {
  return pedido.items
    .filter(item => !item.cancelado)
    .reduce((total, item) => total + item.cantidad * item.precioUnitario, 0);
}
