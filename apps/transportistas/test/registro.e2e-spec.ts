import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { crearAppDeTest } from './crear-app-tests';
import { TransportistasMemoryRepository } from '../src/infrastructure/persistence/transportistas.memory.repository';

const CONTRASENA = 'una-contrasena-larga-y-segura';
const datos = {
  nombre: 'Jesús Sánchez',
  email: 'jesus@ejemplo.com',
  contrasena: CONTRASENA,
};

describe('Registro (e2e)', () => {
  let app: NestExpressApplication;
  let repositorio: TransportistasMemoryRepository;

  beforeEach(async () => {
    ({ app, repositorio } = await crearAppDeTest());
  });

  afterEach(async () => {
    await app.close();
  });

  const servidor = () => app.getHttpServer();

  it('GET /registro → formulario con los tres campos y su autocomplete', async () => {
    const { text } = await request(servidor())
      .get('/registro')
      .expect(200)
      .expect('Content-Type', /html/);

    expect(text).toContain('<h1');
    expect(text).toContain('name="nombre"');
    expect(text).toContain('autocomplete="name"');
    expect(text).toContain('name="email"');
    expect(text).toContain('autocomplete="email"');
    expect(text).toContain('name="contrasena"');
    expect(text).toContain('autocomplete="new-password"');
    expect(text).not.toContain('role="alert"');
  });

  it('un registro correcto guarda la cuenta y redirige a /login sin aviso', async () => {
    const res = await request(servidor())
      .post('/registro')
      .type('form')
      .send(datos)
      .expect(302);

    expect(res.headers.location).toBe('/login');
    expect(repositorio.filas).toHaveLength(1);
    expect(repositorio.filas[0].email.valor).toBe('jesus@ejemplo.com');
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('con un email repetido muestra un error genérico y no crea otra fila', async () => {
    await request(servidor()).post('/registro').type('form').send(datos);

    const res = await request(servidor())
      .post('/registro')
      .type('form')
      .send({ ...datos, nombre: 'Juan Pérez' })
      .expect(422);

    expect(res.text).toContain('role="alert"');
    expect(res.text).toContain('No hemos podido crear la cuenta');

    expect(res.text).not.toContain('aria-invalid');
    expect(res.text).toMatch(/id="email"[^>]*autofocus/);
    expect(res.text).not.toContain(CONTRASENA);
    expect(res.headers['set-cookie']).toBeUndefined();
    expect(repositorio.filas).toHaveLength(1);
    expect(repositorio.filas[0].nombre.valor).toBe('Jesús Sánchez');
  });

  it('con datos no válidos responde 422 y muestra los tres errores', async () => {
    const res = await request(servidor())
      .post('/registro')
      .type('form')
      .send({ nombre: '', email: 'esto-no-es-un-email', contrasena: 'corta' })
      .expect(422)
      .expect('Content-Type', /html/);

    expect(res.text).toContain('role="alert"');
    expect(res.text).toContain('id="nombre-error"');
    expect(res.text).toContain('id="email-error"');
    expect(res.text).toContain('id="contrasena-error"');
    expect(res.text).toContain('aria-invalid="true"');
    expect(repositorio.filas).toHaveLength(0);
  });

  it('el foco va solo al primer campo con error', async () => {
    const res = await request(servidor())
      .post('/registro')
      .type('form')
      .send({ ...datos, email: 'mal', contrasena: 'corta' });

    expect(res.text.match(/autofocus/g)).toHaveLength(1);
    expect(res.text).toMatch(/id="email"[^>]*autofocus/);
  });

  it('al repintar conserva nombre y email, pero no la contraseña', async () => {
    const res = await request(servidor()).post('/registro').type('form').send({
      nombre: 'Jesús Sánchez',
      email: 'jesus@ejemplo.com',
      contrasena: 'corta-pero-mia',
    });

    expect(res.text).toContain('value="Jesús Sánchez"');
    expect(res.text).toContain('value="jesus@ejemplo.com"');
    expect(res.text).not.toContain('corta-pero-mia');
  });

  it('escapa lo que se escribe antes de volver a pintarlo', async () => {
    const res = await request(servidor()).post('/registro').type('form').send({
      nombre: '"><script>alert(1)</script>',
      email: 'mal',
      contrasena: '',
    });

    expect(res.text).not.toContain('<script>alert(1)');
    expect(res.text).toContain('&lt;script&gt;');
  });

  it('sin cuerpo en la petición responde 422 y no falla', async () => {
    await request(servidor()).post('/registro').expect(422);
  });
});
