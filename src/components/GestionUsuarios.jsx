import { useState } from 'react';
import { Badge, Button, Form, Table } from 'react-bootstrap';
import {
  crearUsuarioApi, editarUsuarioApi, cambiarRolUsuarioApi, cambiarActividadUsuarioApi,
} from '../services/adminApi';

const roles = ['CLIENTE', 'OPERADOR', 'ADMINISTRADOR'];
const etiquetas = { CLIENTE: 'cliente', OPERADOR: 'operador', ADMINISTRADOR: 'admin' };
const vacio = { usuario: '', nombre: '', password: '', rol: 'OPERADOR' };

export default function GestionUsuarios({ usuarios, ejecutar, procesando }) {
  const [formulario, setFormulario] = useState(null);
  const [editando, setEditando] = useState(null);

  const guardar = evento => {
    evento.preventDefault();
    if (!window.confirm(editando ? '¿Guardar los cambios del usuario?' : '¿Crear esta cuenta?')) return;
    ejecutar(async () => {
      if (editando) await editarUsuarioApi(editando, formulario.nombre);
      else await crearUsuarioApi(formulario);
      setFormulario(null);
      setEditando(null);
    });
  };

  return <>
    <Button disabled={procesando} onClick={() => { setEditando(null); setFormulario({ ...vacio }); }}>
      Crear cuenta interna
    </Button>
    {formulario && <Form className="border rounded p-3 my-3" onSubmit={guardar}>
      <h4>{editando ? 'Editar usuario' : 'Nueva cuenta interna'}</h4>
      {!editando && <Form.Group className="mb-3" controlId="usuario-cuenta">
        <Form.Label>Usuario</Form.Label>
        <Form.Control required pattern="[a-zA-Z0-9_]{4,80}" value={formulario.usuario}
          onChange={e => setFormulario({ ...formulario, usuario: e.target.value })} />
      </Form.Group>}
      <Form.Group className="mb-3" controlId="usuario-nombre">
        <Form.Label>Nombre</Form.Label>
        <Form.Control required maxLength={150} value={formulario.nombre}
          onChange={e => setFormulario({ ...formulario, nombre: e.target.value })} />
      </Form.Group>
      {!editando && <>
        <Form.Group className="mb-3" controlId="usuario-password">
          <Form.Label>Contraseña</Form.Label>
          <Form.Control required type="password" minLength={6} maxLength={72} value={formulario.password}
            onChange={e => setFormulario({ ...formulario, password: e.target.value })} />
        </Form.Group>
        <Form.Group className="mb-3" controlId="usuario-rol-nuevo">
          <Form.Label>Rol</Form.Label>
          <Form.Select value={formulario.rol} onChange={e => setFormulario({ ...formulario, rol: e.target.value })}>
            {roles.map(rol => <option key={rol} value={rol}>{rol}</option>)}
          </Form.Select>
        </Form.Group>
      </>}
      <Button type="submit" disabled={procesando}>{procesando ? 'Guardando...' : 'Guardar usuario'}</Button>{' '}
      <Button variant="secondary" disabled={procesando} onClick={() => setFormulario(null)}>Cancelar</Button>
    </Form>}
    <Table responsive className="mt-3">
      <thead><tr><th>ID</th><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>{usuarios.map(usuario => <tr key={usuario.id}>
        <td>{usuario.id}</td><td>{usuario.nombre}</td><td>{usuario.usuario}</td>
        <td><Form.Select aria-label={`Rol de ${usuario.usuario}`} size="sm" disabled={procesando}
          value={roles.find(rol => etiquetas[rol] === usuario.rol) ?? usuario.rol}
          onChange={e => {
            const rol = e.target.value;
            if (window.confirm(`¿Cambiar el rol de ${usuario.usuario} a ${rol}?`)) {
              ejecutar(() => cambiarRolUsuarioApi(usuario.id, rol));
            }
          }}>{roles.map(rol => <option key={rol} value={rol}>{rol}</option>)}</Form.Select></td>
        <td><Badge bg={usuario.activo ? 'success' : 'secondary'}>{usuario.activo ? 'Activo' : 'Inactivo'}</Badge></td>
        <td><div className="d-flex gap-2 flex-wrap">
          <Button size="sm" disabled={procesando} onClick={() => {
            setEditando(usuario.id);
            setFormulario({ nombre: usuario.nombre });
          }}>Editar {usuario.usuario}</Button>
          <Button size="sm" variant={usuario.activo ? 'outline-danger' : 'outline-success'} disabled={procesando}
            onClick={() => {
              if (window.confirm(`¿${usuario.activo ? 'Desactivar' : 'Activar'} a ${usuario.usuario}?`)) {
                ejecutar(() => cambiarActividadUsuarioApi(usuario.id, !usuario.activo));
              }
            }}>{usuario.activo ? 'Desactivar' : 'Activar'} {usuario.usuario}</Button>
        </div></td>
      </tr>)}</tbody>
    </Table>
    {!usuarios.length && <p>No hay usuarios registrados.</p>}
  </>;
}
