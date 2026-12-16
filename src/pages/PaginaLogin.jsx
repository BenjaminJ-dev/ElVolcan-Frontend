import { Link, Navigate, useLocation } from 'react-router-dom';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import FormularioLogin from '../components/FormularioLogin';
import { useSesion } from '../context/SesionContext';
import { rutaInicioPorRol } from '../services/usuariosServicio';
import { ROLES } from '../constantes';

// Rutas que solo puede abrir un rol específico
const rolPorRuta = {
  '/admin': ROLES.ADMIN,
  '/operador': ROLES.OPERADOR,
  '/mis-pedidos': ROLES.CLIENTE,
  '/pedido': ROLES.CLIENTE,
};

export default function PaginaLogin() {
  const { state } = useLocation();
  const { sesion, validando } = useSesion();
  if (validando) return <p role="status">Validando sesión...</p>;

  // Conserva el destino solicitado solo si el rol puede acceder a él.
  if (sesion) {
    const rolExigido = rolPorRuta[state?.desde?.split('?')[0]];
    const puedeVolver = state?.desde && (!rolExigido || rolExigido === sesion.rol);
    const destino = sesion.rol === ROLES.CLIENTE && state?.volverCompra
        ? '/pedido'
        : puedeVolver ? state.desde : rutaInicioPorRol(sesion.rol);
    return <Navigate to={destino} replace />;
  }

  return (
      <Row className="justify-content-center">
        <Col md={8} lg={5}>
          <section className="bg-white p-4 rounded border">
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus credenciales para acceder al sistema</p>
            <FormularioLogin />
            <p className="mt-3 mb-0">
              ¿No tienes cuenta? <Link state={state} to="/registro">Regístrate aquí</Link>
            </p>
          </section>
        </Col>
      </Row>
  );
}