import { Form } from 'react-bootstrap';
import { ESTADOS } from '../constantes';

export default function FiltrosPedidos({ filtros, onCambiar }) {
  return <div className="d-flex gap-3 flex-wrap mb-3">
    <Form.Group controlId="filtro-pedido-estado">
      <Form.Label>Estado</Form.Label>
      <Form.Select value={filtros.estado} onChange={e => onCambiar({ ...filtros, estado: e.target.value })}>
        <option value="">Todos</option>
        {Object.values(ESTADOS).map(estado => <option key={estado} value={estado}>{estado}</option>)}
      </Form.Select>
    </Form.Group>
    <Form.Group controlId="filtro-pedido-id">
      <Form.Label>ID de pedido</Form.Label>
      <Form.Control type="number" min="1" step="1" value={filtros.id}
        onChange={e => onCambiar({ ...filtros, id: e.target.value })} />
    </Form.Group>
    <Form.Group controlId="filtro-pedido-cliente">
      <Form.Label>Usuario cliente</Form.Label>
      <Form.Control value={filtros.cliente}
        onChange={e => onCambiar({ ...filtros, cliente: e.target.value })} />
    </Form.Group>
  </div>;
}
