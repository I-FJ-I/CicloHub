import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { err, ok } from '@app/core';
import { PasarelaNoDisponibleError } from '../src/domain/errores';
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

describe('Vistas de estaciones (e2e)', () => {
  let app: NestExpressApplication;
  let estaciones: Awaited<ReturnType<typeof crearAppDeTest>>['estaciones'];
  let agente: ReturnType<typeof request.agent>;

  beforeEach(async () => {
    ({ app, estaciones } = await crearAppDeTest());
    agente = request.agent(app.getHttpServer());
    await agente.post('/registro').type('form').send(datos);
    await agente.post('/login').type('form').send(datos).expect(302);
  });

  afterEach(async () => {
    await app.close();
  });

  describe('GET /estaciones', () => {
    it('sin sesión redirige a /login', async () => {
      await request(app.getHttpServer())
        .get('/estaciones')
        .expect(302)
        .expect('Location', '/login');
    });

    it('busca por el nombre y pinta el resultado', async () => {
      estaciones.listar.mockResolvedValue(ok([circular]));

      const { text } = await agente
        .get('/estaciones')
        .query({ nombre: 'circular' })
        .expect(200)
        .expect('Cache-Control', 'no-store');

      expect(estaciones.listar).toHaveBeenCalledWith('circular');
      expect(text).toContain('Plaza Circular</h2>');
      expect(text).toContain('value="circular"');
    });

    it('sin resultados lo muestra sin fallar', async () => {
      const { text } = await agente
        .get('/estaciones')
        .query({ nombre: '<b>campus</b>' })
        .expect(200);

      expect(text).toContain('No hay ninguna estación con');
      expect(text).not.toContain('<b>campus</b>');
    });

    it('si la pasarela no responde muestra el aviso con 503', async () => {
      const error = new PasarelaNoDisponibleError();
      estaciones.listar.mockResolvedValue(err(error));

      const { text } = await agente.get('/estaciones').expect(503);

      expect(text).toContain('role="alert"');
      expect(text).toContain(error.mensaje);
      expect(text).not.toContain('Todavía no hay estaciones');
    });
  });
});
