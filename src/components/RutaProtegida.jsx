import { Navigate, useLocation } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';

export default function RutaProtegida({ roles, children, permitirVisitante = false }) {
  const { sesion, validando } = useSesion();
  const location = useLocation();

  if (validando) return <p role="status">Validando sesión...</p>;

  if (!sesion && permitirVisitante) return children;

  if (!sesion) {
    return <Navigate to="/login" replace state={{ desde: location.pathname + location.search }} />;
  }
  if (!roles.includes(sesion.rol)) {
    return <Navigate to="/acceso-denegado" replace />;
  }
  return children;
}
