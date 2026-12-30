import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { err, ok } from '@app/core';
import {
  PasarelaNoDisponibleError,
  DisponibilidadNoCalculadaError,
} from '../src/domain/errores';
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

const campus = {
  id: '1c9d7e5f-2b4a-4c6d-9e8f-7a6b5c4d3e2f',
  nombre: 'Campus',
  capacidad: 10,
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

  describe('GET /panel', () => {
    const inscribir = async (id: string) => {
      estaciones.listar.mockResolvedValue(ok([circular, campus]));
      estaciones.obtener.mockResolvedValue(ok(circular));
      await agente.post(`/estaciones/${id}/inscripcion`).expect(200);
    };

    it('sin inscripciones indica que no hay estaciones inscritas', async () => {
      const { text } = await agente
        .get('/panel')
        .expect(200)
        .expect('Cache-Control', 'no-store');

      expect(text).toContain('No tienes estaciones inscritas');
    });

    it.each([
      [{ libres: 0, bicis: 1 }, 'Sin huecos', 'Bicis: 1'],
      [{ libres: 1, bicis: 0 }, 'Huecos: 1', 'Sin bicis'],
    ])('con %j muestra «%s» y «%s»', async (disponibilidad, huecos, bicis) => {
      await inscribir(circular.id);
      estaciones.disponibilidad.mockResolvedValue(ok(disponibilidad));

      const { text } = await agente.get('/panel').expect(200);

      expect(text).toContain('Plaza Circular</h3>');
      expect(text).toContain(huecos);
      expect(text).toContain(bicis);
    });

    it('si una disponibilidad no está calculada, la vista no falla y las demás se ven', async () => {
      await inscribir(circular.id);
      await inscribir(campus.id);
      estaciones.disponibilidad
        .mockResolvedValueOnce(err(new DisponibilidadNoCalculadaError()))
        .mockResolvedValueOnce(ok({ libres: 8, bicis: 2 }));

      const { text } = await agente.get('/panel').expect(200);

      expect(text.match(/Aún no sabemos/g)).toHaveLength(1);
      expect(text).toContain('Huecos: 8');
    });

    it('una estación que ya no existe aparece como no disponible y se puede desinscribir', async () => {
      await inscribir(circular.id);
      estaciones.listar.mockResolvedValue(ok([campus]));

      const { text } = await agente.get('/panel').expect(200);

      expect(text).toContain('Estación no disponible (9b2e4c6a)');
      expect(text).toContain(
        'aria-label="Desinscribirme de Estación no disponible (9b2e4c6a)"',
      );
      await agente.delete(`/estaciones/${circular.id}/inscripcion`).expect(200);
      const despues = await agente.get('/panel').expect(200);
      expect(despues.text).not.toContain('Estación no disponible');
    });

    it('si la pasarela no responde muestra el aviso con 503', async () => {
      const error = new PasarelaNoDisponibleError();
      await inscribir(circular.id);
      estaciones.listar.mockResolvedValue(err(error));

      const { text } = await agente.get('/panel').expect(503);

      expect(text).toContain('Hola, Jesús Sánchez');
      expect(text).toContain(error.mensaje);
      expect(text).not.toContain('Estación no disponible');
    });
  });
});
