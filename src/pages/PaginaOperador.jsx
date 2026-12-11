import { useCallback, useEffect, useRef, useState } from 'react';
import TablaPedidos from '../components/TablaPedidos';
import FiltrosPedidos from '../components/FiltrosPedidos';
import DetallePedido from '../components/DetallePedido';
import GestionInventario from '../components/GestionInventario';
import { useMensaje } from '../context/MensajeContext';
import { obtenerPedidosGestionApi, obtenerDetallePedidoApi, avanzarPedidoApi, cancelarDetalleApi, cancelarPedidoApi } from '../services/pedidosApi';
import { obtenerInventarioApi, obtenerMovimientosInventarioApi } from '../services/inventarioApi';
import { obtenerCatalogoPublico } from '../services/productosServicio';
import { mensajeErrorApi } from '../services/mensajeErrorApi';
import { siguienteEstado } from '../services/reglasPedido';

export default function PaginaOperador() {
  const { mostrarMensaje } = useMensaje();
  const [pedidos, setPedidos] = useState([]);
  const [filtrosPedidos, setFiltrosPedidos] = useState({ estado: '', id: '', cliente: '' });
  const [detallePedido, setDetallePedido] = useState(null);
  const [resumen, setResumen] = useState([]);
  const [movimientos, setMovimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(false);
  const bloqueo = useRef(false);
  const recargar = useCallback(async () => {
    setCargando(true);
    try {
      const [lista, stock, catalogo, historial] = await Promise.all([
        obtenerPedidosGestionApi(filtrosPedidos), obtenerInventarioApi(),
        obtenerCatalogoPublico(), obtenerMovimientosInventarioApi(),
      ]);
      setPedidos(lista); setResumen(stock.map(item => ({ ...item, precio: catalogo.find(p => p.id === item.id)?.precio }))); setError('');
      setMovimientos(historial);
    } catch (fallo) { setError(mensajeErrorApi(fallo)); }
    finally { setCargando(false); }
  }, [filtrosPedidos]);
  useEffect(() => { recargar(); }, [recargar]);
  const ejecutar = async (accion, texto) => {
    if (bloqueo.current) return;
    bloqueo.current = true; setProcesando(true);
    try { await accion(); await recargar(); mostrarMensaje(texto, 'exito'); }
    catch (fallo) { mostrarMensaje(mensajeErrorApi(fallo), 'error'); }
    finally { bloqueo.current = false; setProcesando(false); }
  };
  const avanzar = id => {
    const pedido = pedidos.find(p => p.id === id);
    const destino = siguienteEstado(pedido?.estado);
    if (destino) ejecutar(() => avanzarPedidoApi(id, destino), `Pedido marcado como ${destino}.`);
  };
  const verPedido = async id => {
    try { setDetallePedido(await obtenerDetallePedidoApi(id)); }
    catch (fallo) { mostrarMensaje(mensajeErrorApi(fallo), 'error'); }
  };
  return <>
    <section className="bg-white p-4 rounded border mb-4">
      <h2>Pedidos realizados</h2>
      <p>Revisa pedidos, avanza el estado y cancela mientras estén pendientes.</p>
      {cargando && <p role="status">Cargando pedidos e inventario...</p>}
      {error && <p role="alert">{error} <button type="button" onClick={recargar}>Reintentar</button></p>}
      {!cargando && !error && <FiltrosPedidos filtros={filtrosPedidos} onCambiar={setFiltrosPedidos} />}
      {!cargando && !error && (pedidos.length ? <TablaPedidos pedidos={pedidos} modo="operador" procesando={procesando}
        onVerDetalle={verPedido}
        onAvanzar={avanzar}
        onCancelarItem={(id, detalleId) => ejecutar(() => cancelarDetalleApi(id, detalleId), 'Cilindro cancelado.')}
        onCancelarPedido={id => ejecutar(() => cancelarPedidoApi(id), 'Pedido cancelado.')} /> : <p>Todavía no hay pedidos registrados.</p>)}
      <DetallePedido pedido={detallePedido} onCerrar={() => setDetallePedido(null)} />
    </section>
    <section className="bg-white p-4 rounded border mb-4">
      <h2>Inventario de productos</h2>
      <p>Stock físico, comprometido y disponible según H2.</p>
      {!cargando && !error && <GestionInventario resumen={resumen} movimientos={movimientos}
        ejecutar={accion => ejecutar(accion, 'Inventario actualizado.')} procesando={procesando} />}
    </section>
  </>;
}
