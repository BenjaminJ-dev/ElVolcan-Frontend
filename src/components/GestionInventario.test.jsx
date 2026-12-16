import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import GestionInventario from './GestionInventario';
import { ajustarInventarioApi, reponerInventarioApi } from '../services/inventarioApi';

vi.mock('../services/inventarioApi', () => ({
  ajustarInventarioApi: vi.fn(),
  reponerInventarioApi: vi.fn(),
}));

it('confirma reposición y ajuste con datos reales del formulario', async () => {
  const usuario = userEvent.setup();
  const ejecutar = vi.fn(accion => accion());
  const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(<GestionInventario resumen={[{ id: '5KG', nombre: 'Cilindro', total: 25, pendiente: 2, disponible: 23 }]}
    ejecutar={ejecutar} procesando={false} />);

  expect(screen.getByText('23')).toBeInTheDocument();
  await usuario.click(screen.getByRole('button', { name: 'Reponer 5KG' }));
  await usuario.type(screen.getByLabelText('Cantidad a sumar'), '3');
  await usuario.click(screen.getByRole('button', { name: 'Confirmar cambio' }));
  expect(reponerInventarioApi).toHaveBeenCalledWith('5KG', '3');

  await usuario.click(screen.getByRole('button', { name: 'Ajustar 5KG' }));
  await usuario.clear(screen.getByLabelText('Nuevo stock físico'));
  await usuario.type(screen.getByLabelText('Nuevo stock físico'), '24');
  await usuario.type(screen.getByLabelText('Motivo del ajuste'), 'Conteo');
  await usuario.click(screen.getByRole('button', { name: 'Confirmar cambio' }));
  expect(ajustarInventarioApi).toHaveBeenCalledWith('5KG', '24', 'Conteo');
  expect(confirmar).toHaveBeenCalledTimes(2);
  confirmar.mockRestore();
});

it('muestra el historial manual recibido desde la API', () => {
  render(<GestionInventario resumen={[]} movimientos={[{
    id: 1, productoId: '5KG', stockAnterior: 25, stockNuevo: 28,
    motivo: 'Reposición de prueba', fecha: '2026-12-10T12:00:00Z',
  }]} ejecutar={vi.fn()} procesando={false} />);

  expect(screen.getByText('Movimientos manuales recientes')).toBeInTheDocument();
  expect(screen.getByText('Reposición de prueba')).toBeInTheDocument();
  expect(screen.getByText('28')).toBeInTheDocument();
});
