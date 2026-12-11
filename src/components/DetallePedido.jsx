import { formatearPesos } from '../constantes';

export default function DetallePedido({ pedido, onCerrar }) {
  if (!pedido) return null;
  return <aside className="border rounded p-3 mt-3" aria-label="Detalle del pedido">
    <div className="d-flex justify-content-between">
      <h3 className="h5">Pedido #{pedido.id}</h3>
      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCerrar}>Cerrar detalle</button>
    </div>
    <p>Cliente: {pedido.usuario}. Entrega: {pedido.nombre}, {pedido.direccion}. Teléfono: {pedido.telefono}.</p>
    <p>Fecha: {pedido.fecha}. Estado: {pedido.estado}.</p>
    <ul>{pedido.items.map(item => <li key={item.id ?? item.cilindro}>
      {item.cantidad} × {item.nombre ?? item.cilindro} — {formatearPesos(item.precioUnitario)} c/u
      {item.cancelado ? ' (cancelado)' : ''}
    </li>)}</ul>
  </aside>;
}
