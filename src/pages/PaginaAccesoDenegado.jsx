import { Link } from 'react-router-dom';
import { useSesion } from '../context/SesionContext';
import { rutaInicioPorRol } from '../services/usuariosServicio';

export default function PaginaAccesoDenegado() {
  const { sesion, validando } = useSesion();
  const panel = sesion ? rutaInicioPorRol(sesion.rol) : null;

  if (validando) return <p role="status">Validando sesión...</p>;

  return (
    <section className="bg-white border rounded p-4 mx-auto text-center" style={{ maxWidth: 560 }}>
      <h1>Acceso denegado</h1>
      <p>No tienes permisos para acceder a esta sección.</p>
      <div className="d-flex flex-wrap justify-content-center gap-2">
        <Link className="btn btn-primary" to="/">Volver al inicio</Link>
        {panel && panel !== '/' && panel !== '/login' && (
          <Link className="btn btn-outline-primary" to={panel}>Ir a mi panel</Link>
        )}
      </div>
    </section>
  );
}
