import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import GestionUsuarios from './GestionUsuarios';
import { crearUsuarioApi, cambiarRolUsuarioApi, cambiarActividadUsuarioApi } from '../services/adminApi';

vi.mock('../services/adminApi', () => ({
  crearUsuarioApi: vi.fn(),
  editarUsuarioApi: vi.fn(),
  cambiarRolUsuarioApi: vi.fn(),
  cambiarActividadUsuarioApi: vi.fn(),
}));

it('crea una cuenta y confirma cambios sensibles mediante la API', async () => {
  const usuario = userEvent.setup();
  const ejecutar = vi.fn(accion => accion());
  const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(<GestionUsuarios usuarios={[{ id: 7, usuario: 'operador1', nombre: 'Operador', rol: 'operador', activo: true }]}
    ejecutar={ejecutar} procesando={false} />);

  await usuario.click(screen.getByRole('button', { name: 'Crear cuenta interna' }));
  await usuario.type(screen.getByLabelText('Usuario'), 'nuevo1');
  await usuario.type(screen.getByLabelText('Nombre'), 'Nuevo usuario');
  await usuario.type(screen.getByLabelText('Contraseña'), 'segura123');
  await usuario.click(screen.getByRole('button', { name: 'Guardar usuario' }));
  expect(crearUsuarioApi).toHaveBeenCalledWith(expect.objectContaining({ usuario: 'nuevo1', rol: 'OPERADOR' }));

  await usuario.selectOptions(screen.getByLabelText('Rol de operador1'), 'CLIENTE');
  expect(cambiarRolUsuarioApi).toHaveBeenCalledWith(7, 'CLIENTE');
  await usuario.click(screen.getByRole('button', { name: 'Desactivar operador1' }));
  expect(cambiarActividadUsuarioApi).toHaveBeenCalledWith(7, false);
  expect(confirmar).toHaveBeenCalledTimes(3);
  confirmar.mockRestore();
});
