import Table from 'react-bootstrap/Table';
import { formatearPesos } from '../constantes';

export default function TablaInventario({ resumen }) {
  return (
    <Table responsive className="align-middle">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Precio</th>
          <th>Stock físico</th>
          <th>Comprometido</th>
          <th>Disponible</th>
        </tr>
      </thead>
      <tbody>
        {resumen.map((producto) => (
          <tr key={producto.id}>
            <td>{producto.nombre}</td>
            <td>{producto.precio == null ? '—' : formatearPesos(producto.precio)}</td>
            <td>{producto.total}</td>
            <td>{producto.pendiente}</td>
            <td>{producto.disponible}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
