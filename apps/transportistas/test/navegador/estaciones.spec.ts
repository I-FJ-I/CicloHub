/**
 * @jest-environment jsdom
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import '@testing-library/jest-dom';
import { fireEvent, screen } from '@testing-library/dom';
import hbs from 'hbs';

const PRESENTACION = join(__dirname, '..', '..', 'src', 'presentation');
const plantilla = hbs.handlebars.compile(
  readFileSync(join(PRESENTACION, 'views', 'estaciones.hbs'), 'utf8'),
);

const circular = {
  id: '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  nombre: 'Plaza Circular',
  capacidad: 20,
  inscrita: false,
};
const campus = {
  id: '1c9d7e5f-2b4a-4c6d-9e8f-7a6b5c4d3e2f',
  nombre: 'Campus',
  capacidad: 10,
  inscrita: true,
};

const axios = jest.fn();
const boton = (name: string) => screen.getByRole('button', { name });

describe('Listado de estaciones (navegador)', () => {
  beforeEach(() => {
    axios.mockReset().mockResolvedValue({ status: 200 });
    Object.assign(globalThis, { axios });
    document.body.innerHTML = plantilla({ estaciones: [circular, campus] });
    jest.resetModules();
    jest.requireActual(join(PRESENTACION, 'public', 'js', 'estaciones.js'));
  });

  it('inscribe, cambia el botón sin que pierda el foco y anuncia el resultado', async () => {
    const pulsado = boton('Inscribirme en Plaza Circular');
    pulsado.focus();

    fireEvent.click(pulsado);

    expect(
      await screen.findByText('Te has inscrito en Plaza Circular.'),
    ).toBeInTheDocument();
    expect(axios).toHaveBeenCalledWith({
      method: 'post',
      url: `/estaciones/${circular.id}/inscripcion`,
      timeout: 10000,
    });
    expect(boton('Desinscribirme de Plaza Circular')).toHaveFocus();
  });

  it('desinscribe y vuelve a ofrecer la inscripción', async () => {
    fireEvent.click(boton('Desinscribirme de Campus'));

    expect(
      await screen.findByRole('button', { name: 'Inscribirme en Campus' }),
    ).toHaveTextContent('Inscribirme');
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'delete',
        url: `/estaciones/${campus.id}/inscripcion`,
      }),
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Te has desinscrito de Campus.',
    );
  });

  it('mientras la petición sigue en marcha, volver a pulsar no la repite', () => {
    axios.mockReturnValue(new Promise(() => {}));
    const pulsado = boton('Inscribirme en Plaza Circular');

    fireEvent.click(pulsado);
    fireEvent.click(pulsado);

    expect(axios).toHaveBeenCalledTimes(1);
    expect(pulsado).toHaveAttribute('aria-disabled', 'true');
  });

  it.each([
    [
      'la sesión ha caducado (401)',
      { response: { status: 401, data: { message: 'Unauthorized' } } },
      'Tu sesión ha caducado. Recarga la página para volver a entrar.',
    ],
    [
      'la pasarela no responde (503)',
      { response: { status: 503, data: { message: 'Mensaje del servidor' } } },
      'Mensaje del servidor',
    ],
    [
      'no hay respuesta',
      new Error('Network Error'),
      'No hemos podido aplicar el cambio. Inténtalo de nuevo en unos minutos.',
    ],
  ])(
    'si %s, avisa y deja el botón como estaba',
    async (_caso, error, mensaje) => {
      axios.mockRejectedValue(error);

      fireEvent.click(boton('Inscribirme en Plaza Circular'));

      expect(await screen.findByText(mensaje)).toBeInTheDocument();
      expect(boton('Inscribirme en Plaza Circular')).not.toHaveAttribute(
        'aria-disabled',
      );
    },
  );

  it('si axios no se ha cargado, avisa', () => {
    Reflect.deleteProperty(globalThis, 'axios');

    fireEvent.click(boton('Inscribirme en Plaza Circular'));

    expect(screen.getByRole('alert')).toHaveTextContent('Recarga la página');
    expect(boton('Inscribirme en Plaza Circular')).toBeInTheDocument();
  });
});
