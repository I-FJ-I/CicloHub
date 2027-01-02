/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { fireEvent, screen } from '@testing-library/dom';
import { abrirPagina } from './abrir-pagina';

const circular = {
  id: '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  titulo: 'Plaza Circular',
  libres: 17,
  bicis: 3,
};
const noDisponible = {
  id: '1c9d7e5f-2b4a-4c6d-9e8f-7a6b5c4d3e2f',
  titulo: 'Estación no disponible (1c9d7e5f)',
  aviso: 'Ya no forma parte de CicloHub.',
};

const axios = jest.fn();
const boton = (name: string) => screen.getByRole('button', { name });

describe('Panel (navegador)', () => {
  beforeEach(() => {
    axios.mockReset().mockResolvedValue({ status: 200 });
    Object.assign(globalThis, { axios });
    abrirPagina('panel', { estaciones: [circular, noDisponible] });
  });

  it('al desinscribirse de una estación quita solo esa', async () => {
    fireEvent.click(
      boton('Desinscribirme de Estación no disponible (1c9d7e5f)'),
    );
    expect(
      await screen.findByText(
        'Te has desinscrito de Estación no disponible (1c9d7e5f).',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(noDisponible.titulo)).not.toBeInTheDocument();
    expect(boton('Desinscribirme de Plaza Circular')).toBeInTheDocument();
    expect(screen.getByText(/No tienes estaciones/)).not.toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Mis estaciones' }),
    ).toHaveFocus();
  });

  it('al quitar todas las estaciones indica que no hay estaciones inscritas', async () => {
    fireEvent.click(
      boton('Desinscribirme de Estación no disponible (1c9d7e5f)'),
    );
    await screen.findByText(
      'Te has desinscrito de Estación no disponible (1c9d7e5f).',
    );

    fireEvent.click(boton('Desinscribirme de Plaza Circular'));
    await screen.findByText('Te has desinscrito de Plaza Circular.');

    expect(screen.getByText(/No tienes estaciones/)).toBeVisible();
  });

  it('si falla al desinscribir, la fila se queda y se avisa', async () => {
    axios.mockRejectedValue(new Error('Network Error'));

    fireEvent.click(boton('Desinscribirme de Plaza Circular'));

    expect(await screen.findByText(/No hemos podido aplicar/)).toBeVisible();
    expect(boton('Desinscribirme de Plaza Circular')).toBeInTheDocument();
  });
});
