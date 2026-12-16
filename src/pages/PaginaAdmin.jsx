import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Table, Form, Row, Col, Nav, Card, Badge } from 'react-bootstrap';
import GestionInventario from '../components/GestionInventario';
import TablaPedidos from '../components/TablaPedidos';
import FiltrosPedidos from '../components/FiltrosPedidos';
import DetallePedido from '../components/DetallePedido';
import GestionUsuarios from '../components/GestionUsuarios';
import { obtenerProductosAdminApi, guardarProductoApi, desactivarProductoApi, obtenerUsuariosApi, obtenerIndicadoresApi, adaptarIndicadores } from '../services/adminApi';
import { obtenerPedidosGestionApi, obtenerDetallePedidoApi, avanzarPedidoApi, cancelarDetalleApi, cancelarPedidoApi } from '../services/pedidosApi';
import { obtenerInventarioApi, obtenerMovimientosInventarioApi } from '../services/inventarioApi';
import { mensajeErrorApi } from '../services/mensajeErrorApi';
import { useMensaje } from '../context/MensajeContext';
import { formatearPesos } from '../constantes';
import { siguienteEstado } from '../services/reglasPedido';

const nuevo = { id: '', nombre: '', descripcion: '', precio: '', stock: '0' };
export default function PaginaAdmin() {
  const [seccion, setSeccion] = useState('Dashboard');
  const [productos, setProductos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [filtrosPedidos, setFiltrosPedidos] = useState({ estado: '', id: '', cliente: '' });
  const [detallePedido, setDetallePedido] = useState(null);
  const [inventario, setInventario] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [indicadores, setIndicadores] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);
  const bloqueo = useRef(false);
  const [formulario, setFormulario] = useState(null);
  const [editando, setEditando] = useState(null);
  const { mostrarMensaje } = useMensaje();
  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      const [i, u, p, pedidosApi, stock, historial] = await Promise.all([
        obtenerIndicadoresApi(), obtenerUsuariosApi(), obtenerProductosAdminApi(),
        obtenerPedidosGestionApi(filtrosPedidos), obtenerInventarioApi(),
        obtenerMovimientosInventarioApi(),
      ]);
      setIndicadores(adaptarIndicadores(i)); setUsuarios(u); setProductos(p); setPedidos(pedidosApi);
      setInventario(stock.map(item => ({ ...item, precio: p.find(producto => producto.id === item.id)?.precio })));
      setMovimientos(historial);
      setError('');
    } catch (fallo) { setError(mensajeErrorApi(fallo)); }
    finally { setCargando(false); }
  }, [filtrosPedidos]);
  useEffect(() => { recargar(); }, [recargar]);
  const ejecutar = async accion => {
    if (bloqueo.current) return;
    bloqueo.current = true; setProcesando(true);
    try { await accion(); await recargar(); setFormulario(null); mostrarMensaje('Operación realizada correctamente.', 'exito'); }
    catch (fallo) { mostrarMensaje(mensajeErrorApi(fallo), 'error'); }
    finally { bloqueo.current = false; setProcesando(false); }
  };
  const guardar = evento => {
    evento.preventDefault();
    if (!window.confirm('¿Guardar los cambios del producto?')) return;
    ejecutar(() => guardarProductoApi(formulario, editando));
  };
  const verPedido = async id => {
    try { setDetallePedido(await obtenerDetallePedidoApi(id)); }
    catch (fallo) { mostrarMensaje(mensajeErrorApi(fallo), 'error'); }
  };
  const avanzar = id => {
    const destino = siguienteEstado(pedidos.find(pedido => pedido.id === id)?.estado);
    if (destino) ejecutar(() => avanzarPedidoApi(id, destino));
  };
  return <>
    <section className="bg-white p-4 rounded border mb-4">
      <h2>Panel de administración</h2>
      <p>Supervisión del catálogo, pedidos e inventario.</p>
      <Nav variant="pills" className="gap-2 flex-wrap" aria-label="Secciones administrativas">
        {['Dashboard', 'Productos', 'Pedidos', 'Inventario', 'Usuarios'].map(nombre => (
          <Nav.Item key={nombre}>
            <Nav.Link as="button" active={seccion === nombre} onClick={() => setSeccion(nombre)}>
              {nombre}
            </Nav.Link>
          </Nav.Item>
        ))}
      </Nav>
    </section>
    <section className="bg-white p-4 rounded border">
      <h3>{seccion}</h3>
      {cargando && <p role="status">Cargando administración...</p>}
      {error && <p role="alert">{error} <button type="button" onClick={recargar}>Reintentar</button></p>}
      {!cargando && !error && seccion === 'Dashboard' && <>
        <Row xs={1} md={2} lg={4} className="g-3">
          {Object.entries(indicadores).map(([nombre, valor]) => (
            <Col key={nombre}>
              <Card className="h-100">
                <Card.Body>
                  <Card.Title className="h6">{nombre}</Card.Title>
                  <p className="fs-3 mb-0">
                    {nombre === 'Monto de pedidos entregados' ? formatearPesos(valor) : valor}
                  </p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
        <p className="text-muted mt-3">El monto entregado no representa pagos efectivamente cobrados.</p>
      </>}
      {!cargando && !error && seccion === 'Productos' && <>
        <Button disabled={procesando} onClick={() => {
          setEditando(null);
          setFormulario({ ...nuevo });
        }}>
          Crear producto
        </Button>
        {formulario && <Form onSubmit={guardar} className="border rounded p-3 my-3">
          <h4>{editando ? 'Editar producto' : 'Nuevo cilindro'}</h4>
          <Row>
            {[
              ['id', 'Identificador'],
              ['nombre', 'Nombre'],
              ['descripcion', 'Descripción'],
              ['precio', 'Precio'],
              ...(!editando ? [['stock', 'Stock inicial']] : []),
            ].map(([campo, etiqueta]) => (
              <Col md={6} key={campo}>
                <Form.Group className="mb-3" controlId={`producto-${campo}`}>
                  <Form.Label>{etiqueta}</Form.Label>
                  <Form.Control
                    required
                    disabled={campo === 'id' && !!editando}
                    type={['precio', 'stock'].includes(campo) ? 'number' : 'text'}
                    min={campo === 'precio' ? 1 : 0}
                    step="1"
                    value={formulario[campo]}
                    onChange={e => setFormulario({ ...formulario, [campo]: e.target.value })}
                  />
                </Form.Group>
              </Col>
            ))}
          </Row>
          <Button type="submit" disabled={procesando}>
            {procesando ? 'Guardando...' : 'Guardar producto'}
          </Button>{' '}
          <Button variant="secondary" disabled={procesando} onClick={() => setFormulario(null)}>
            Cancelar
          </Button>
        </Form>}
        <Table responsive className="mt-3">
          <thead>
            <tr><th>ID</th><th>Nombre</th><th>Precio</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {productos.map(producto => (
              <tr key={producto.id}>
                <td>{producto.id}</td>
                <td>{producto.nombre}</td>
                <td>{formatearPesos(producto.precio)}</td>
                <td>
                  <Badge bg={producto.activo ? 'success' : 'secondary'}>
                    {producto.activo ? 'Activo' : 'Inactivo'}
                  </Badge>
                </td>
                <td>
                  <div className="d-flex gap-2 flex-wrap">
                    <Button size="sm" disabled={procesando} onClick={() => {
                      setEditando(producto.id);
                      setFormulario({ ...producto });
                    }}>
                      Editar {producto.id}
                    </Button>
                    <Button size="sm" variant="outline-danger" disabled={!producto.activo || procesando}
                      onClick={() => {
                        if (window.confirm('¿Desactivar este producto para nuevas compras?')) {
                          ejecutar(() => desactivarProductoApi(producto.id));
                        }
                      }}>
                      Desactivar {producto.id}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        {!productos.length && <p>No hay productos registrados.</p>}
      </>}
      {!cargando && !error && seccion === 'Pedidos' && <>
        <FiltrosPedidos filtros={filtrosPedidos} onCambiar={setFiltrosPedidos} />
        {pedidos.length ? <TablaPedidos pedidos={pedidos} modo="admin" procesando={procesando}
          onVerDetalle={verPedido} onAvanzar={avanzar}
          onCancelarItem={(id, detalleId) => ejecutar(() => cancelarDetalleApi(id, detalleId))}
          onCancelarPedido={id => ejecutar(() => cancelarPedidoApi(id))} /> :
          <p>{filtrosPedidos.estado || filtrosPedidos.id || filtrosPedidos.cliente ? 'No hay pedidos con esos filtros.' : 'No hay pedidos registrados.'}</p>}
        <DetallePedido pedido={detallePedido} onCerrar={() => setDetallePedido(null)} />
      </>}
      {!cargando && !error && seccion === 'Inventario' &&
        <GestionInventario resumen={inventario} movimientos={movimientos} ejecutar={ejecutar} procesando={procesando} />}
      {!cargando && !error && seccion === 'Usuarios' &&
        <GestionUsuarios usuarios={usuarios} ejecutar={ejecutar} procesando={procesando} />}
    </section>
  </>;
}
