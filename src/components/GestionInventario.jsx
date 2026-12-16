import { useState } from 'react';
import { Button, Form, Table } from 'react-bootstrap';
import TablaInventario from './TablaInventario';
import { ajustarInventarioApi, reponerInventarioApi } from '../services/inventarioApi';

export default function GestionInventario({ resumen, movimientos = [], ejecutar, procesando }) {
  const [edicion, setEdicion] = useState(null);

  const guardar = evento => {
    evento.preventDefault();
    const accion = edicion.tipo === 'reponer' ? 'reposición' : 'ajuste';
    if (!window.confirm(`¿Confirmar ${accion} de ${edicion.id}?`)) return;
    ejecutar(async () => {
      if (edicion.tipo === 'reponer') await reponerInventarioApi(edicion.id, edicion.cantidad);
      else await ajustarInventarioApi(edicion.id, edicion.stockFisico, edicion.motivo);
      setEdicion(null);
    });
  };

  return <>
    {resumen.length ? <>
      <TablaInventario resumen={resumen} />
      <div className="d-flex gap-2 flex-wrap mb-3">
        {resumen.map(producto => <div key={producto.id} className="d-flex gap-2">
          <Button size="sm" disabled={procesando} onClick={() => setEdicion({ id: producto.id, tipo: 'reponer', cantidad: '' })}>
            Reponer {producto.id}
          </Button>
          <Button size="sm" variant="outline-secondary" disabled={procesando}
            onClick={() => setEdicion({ id: producto.id, tipo: 'ajustar', stockFisico: String(producto.total), motivo: '' })}>
            Ajustar {producto.id}
          </Button>
        </div>)}
      </div>
    </> : <p>No hay inventario registrado.</p>}
    {edicion && <Form className="border rounded p-3" onSubmit={guardar}>
      <h4>{edicion.tipo === 'reponer' ? 'Reponer' : 'Ajustar'} {edicion.id}</h4>
      {edicion.tipo === 'reponer' ? <Form.Group className="mb-3" controlId="cantidad-reposicion">
        <Form.Label>Cantidad a sumar</Form.Label>
        <Form.Control required type="number" min="1" step="1" value={edicion.cantidad}
          onChange={e => setEdicion({ ...edicion, cantidad: e.target.value })} />
      </Form.Group> : <>
        <Form.Group className="mb-3" controlId="stock-ajustado">
          <Form.Label>Nuevo stock físico</Form.Label>
          <Form.Control required type="number" min="0" step="1" value={edicion.stockFisico}
            onChange={e => setEdicion({ ...edicion, stockFisico: e.target.value })} />
        </Form.Group>
        <Form.Group className="mb-3" controlId="motivo-ajuste">
          <Form.Label>Motivo del ajuste</Form.Label>
          <Form.Control required maxLength={300} value={edicion.motivo}
            onChange={e => setEdicion({ ...edicion, motivo: e.target.value })} />
        </Form.Group>
      </>}
      <Button type="submit" disabled={procesando}>{procesando ? 'Guardando...' : 'Confirmar cambio'}</Button>{' '}
      <Button variant="secondary" disabled={procesando} onClick={() => setEdicion(null)}>Cancelar</Button>
    </Form>}
    <h4 className="mt-4">Movimientos manuales recientes</h4>
    {movimientos.length ? (
      <Table responsive size="sm" className="align-middle">
        <thead><tr><th>Fecha</th><th>Producto</th><th>Anterior</th><th>Nuevo</th><th>Motivo</th></tr></thead>
        <tbody>{movimientos.map(movimiento => (
          <tr key={movimiento.id}>
            <td>{new Date(movimiento.fecha).toLocaleString('es-CL')}</td>
            <td>{movimiento.productoId}</td>
            <td>{movimiento.stockAnterior}</td>
            <td>{movimiento.stockNuevo}</td>
            <td>{movimiento.motivo}</td>
          </tr>
        ))}</tbody>
      </Table>
    ) : <p>No hay movimientos manuales registrados.</p>}
  </>;
}
