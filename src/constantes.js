export const ROLES = {
  CLIENTE: 'cliente',
  OPERADOR: 'operador',
  ADMIN: 'admin',
};

export const ESTADOS = {
  PENDIENTE: 'Pendiente',
  EN_CAMINO: 'En camino',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
};

export const MAX_CANTIDAD = 4;

export function formatearPesos(monto) {
  return `$${monto.toLocaleString('es-CL')}`;
}
