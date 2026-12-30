import { HttpService } from '@nestjs/axios';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { err, ok } from '@app/core';
import { PasarelaNoDisponibleError } from '../src/domain/errores';
import type { InscripcionesMemoryRepository } from '../src/infrastructure/persistence/inscripciones.memory.repository';
import { crearAppDeTest } from './crear-app-tests';

const datos = {
  nombre: 'Jesús Sánchez',
  email: 'jesus@ejemplo.com',
  contrasena: 'una-contrasena-larga-y-segura',
};
const circular = {
  id: '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  nombre: 'Plaza Circular',
  capacidad: 20,
};
const RUTA = `/estaciones/${circular.id}/inscripcion`;

const ACCEPT_AXIOS = 'application/json, text/plain, */*';
const ACCEPT_NAVEGADOR =
  'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8';

describe('Inscripciones (e2e)', () => {
  let app: NestExpressApplication;
  let inscripciones: InscripcionesMemoryRepository;
  let estaciones: Awaited<ReturnType<typeof crearAppDeTest>>['estaciones'];

  beforeEach(async () => {
    ({ app, inscripciones, estaciones } = await crearAppDeTest());
    estaciones.obtener.mockResolvedValue(ok(circular));
  });

  afterEach(async () => {
    await app.close();
  });

  const servidor = () => app.getHttpServer();
  const entrar = async () => {
    const agente = request.agent(servidor());
    await agente.post('/registro').type('form').send(datos);
    await agente.post('/login').type('form').send(datos).expect(302);
    return agente.set('Accept', ACCEPT_AXIOS);
  };

  it('con sesión, inscribe y desinscribe con respuesta JSON', async () => {
    const agente = await entrar();

    await agente
      .post(RUTA)
      .expect(200)
      .expect({ estacionId: circular.id, inscrita: true });
    expect(inscripciones.filas).toHaveLength(1);

    await agente
      .delete(RUTA)
      .expect(200)
      .expect({ estacionId: circular.id, inscrita: false });
    expect(inscripciones.filas).toHaveLength(0);
  });

  it('si la pasarela no responde, el 503 llega en JSON con su mensaje', async () => {
    const error = new PasarelaNoDisponibleError();
    estaciones.obtener.mockResolvedValue(err(error));
    const agente = await entrar();

    await agente
      .post(RUTA)
      .expect(503)
      .expect({ statusCode: 503, message: error.mensaje });
  });

  it.each(['post', 'delete'] as const)(
    'sin sesión, %s con axios recibe un 401 en JSON y no cambia nada',
    async (metodo) => {
      await request(servidor())
        [metodo](RUTA)
        .set('Accept', ACCEPT_AXIOS)
        .expect(401)
        .expect({ message: 'Unauthorized', statusCode: 401 });
      expect(inscripciones.filas).toHaveLength(0);
    },
  );

  it('sin sesión, una página abierta en el navegador redirige a /login', async () => {
    await request(servidor())
      .get('/panel')
      .set('Accept', ACCEPT_NAVEGADOR)
      .expect(302)
      .expect('Location', '/login');
  });

  it('las peticiones a la pasarela y a json-server esperan 5 s como máximo', () => {
    expect(app.get(HttpService).axiosRef.defaults.timeout).toBe(5000);
  });
});
