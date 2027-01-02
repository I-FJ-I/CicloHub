import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import request from 'supertest';
import { crearAppDeTest } from './crear-app-tests';
import { TransportistasMemoryRepository } from '../src/infrastructure/persistence/transportistas.memory.repository';

const CONTRASENA = 'una-contrasena-larga-y-segura';
const datos = {
  nombre: 'Jesús Sánchez',
  email: 'jesus@ejemplo.com',
  contrasena: CONTRASENA,
};

// Devuelve la cookie de la sesión a partir de la respuesta
function cookieDe(res: request.Response): string {
  const cookies = res.headers['set-cookie'] as unknown as string[];
  return cookies.find((c) => c.startsWith('connect.sid=')) ?? '';
}

// Devuelve el valor de la cookie que se le pasaría al navegador.
const valorDe = (cookie: string): string => cookie.split(';')[0];

describe('Sesión (e2e)', () => {
  let app: NestExpressApplication;
  let repositorio: TransportistasMemoryRepository;

  beforeEach(async () => {
    ({ app, repositorio } = await crearAppDeTest((a) => {
      // Crea una sesión sin usuario, como la que un atacante
      // podría plantar en el navegador de otra persona antes de que entre
      a.use('/__sesion-previa', (req: Request, res: Response) => {
        (req.session as unknown as Record<string, number>).plantada = 1;
        res.sendStatus(204);
      });
    }));
    await request(app.getHttpServer())
      .post('/registro')
      .type('form')
      .send(datos);
  });

  afterEach(async () => {
    await app.close();
  });

  const servidor = () => app.getHttpServer();
  const entrar = (cookie?: string) => {
    const peticion = request(servidor()).post('/login').type('form');
    return (cookie ? peticion.set('Cookie', cookie) : peticion).send({
      email: datos.email,
      contrasena: datos.contrasena,
    });
  };

  it('recorrido completo: registro → login → panel → logout → panel redirige a /login', async () => {
    const agente = request.agent(servidor());

    const login = await agente
      .post('/login')
      .type('form')
      .send({ email: datos.email, contrasena: CONTRASENA })
      .expect(302);
    expect(login.headers.location).toBe('/panel');

    const panel = await agente.get('/panel').expect(200);
    expect(panel.text).toContain('Hola, Jesús Sánchez');
    const logout = await agente.post('/logout').expect(302);
    expect(logout.headers.location).toBe('/');
    expect(cookieDe(logout)).toMatch(/connect\.sid=;/);
    const despues = await agente.get('/panel').expect(302);
    expect(despues.headers.location).toBe('/login');
  });

  it('GET /panel sin sesión redirige a /login', async () => {
    const res = await request(servidor()).get('/panel').expect(302);

    expect(res.headers.location).toBe('/login');
  });

  it('GET /login → formulario con autocomplete y sin errores', async () => {
    const { text } = await request(servidor()).get('/login').expect(200);

    expect(text).toContain('name="email"');
    expect(text).toContain('autocomplete="email"');
    expect(text).toContain('name="contrasena"');
    expect(text).toContain('autocomplete="current-password"');
    expect(text).not.toContain('role="alert"');
    expect(text).not.toContain('autofocus');
  });

  describe('login fallido', () => {
    const fallar = (email: string, contrasena: string) =>
      request(servidor())
        .post('/login')
        .type('form')
        .send({ email, contrasena });

    it('muestra el error en el formulario, con 401 y sin redirigir', async () => {
      const res = await fallar(datos.email, 'contrasena-equivocada').expect(
        401,
      );

      expect(res.headers.location).toBeUndefined();
      expect(res.text).toContain('role="alert"');
      expect(res.text).toContain('El email o la contraseña no son correctos');
      expect(res.headers['set-cookie']).toBeUndefined();
    });

    it('da el mismo mensaje con un email que no existe y con una contraseña errónea', async () => {
      const inexistente = await fallar(
        'nadie@correo.com',
        'contrasena-equivocada',
      );
      const erronea = await fallar(datos.email, 'contrasena-equivocada');

      expect(inexistente.status).toBe(401);
      expect(erronea.status).toBe(401);
      expect(inexistente.text.replace('nadie@correo.com', 'X')).toBe(
        erronea.text.replace(datos.email, 'X'),
      );
    });

    it('conserva el email, no la contraseña, y pone el foco en el email', async () => {
      const res = await fallar(datos.email, 'contrasena-equivocada');

      expect(res.text).toContain('value="jesus@ejemplo.com"');
      expect(res.text).not.toContain('contrasena-equivocada');
      expect(res.text).toMatch(/id="email"[^>]*autofocus/);
    });

    it('un cuerpo vacío tampoco rompe el servidor', async () => {
      await request(servidor()).post('/login').expect(401);
    });
  });

  describe('la cookie de sesión', () => {
    it('es HttpOnly y SameSite=Lax', async () => {
      const cookie = cookieDe(await entrar());
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('SameSite=Lax');
      expect(cookie).toContain('Path=/');
      expect(cookie).toMatch(/Expires=/);
    });

    it('cambia al iniciar sesión, y la anterior deja de valer', async () => {
      const previa = await request(servidor())
        .get('/__sesion-previa')
        .expect(204);
      const antes = valorDe(cookieDe(previa));

      const login = await entrar(antes).expect(302);
      const despues = valorDe(cookieDe(login));

      expect(despues).not.toBe(antes);
      await request(servidor()).get('/panel').set('Cookie', antes).expect(302);
      await request(servidor())
        .get('/panel')
        .set('Cookie', despues)
        .expect(200);
    });
  });

  describe('con la sesión iniciada', () => {
    it.each(['/login', '/registro'])(
      'GET %s redirige a /panel',
      async (ruta) => {
        const agente = request.agent(servidor());
        await agente.post('/login').type('form').send(datos).expect(302);

        const res = await agente.get(ruta).expect(302);

        expect(res.headers.location).toBe('/panel');
      },
    );

    it('POST /registro y POST /login redirigen a /panel sin crear nada', async () => {
      const agente = request.agent(servidor());
      await agente.post('/login').type('form').send(datos).expect(302);

      const registro = await agente
        .post('/registro')
        .type('form')
        .send({ ...datos, email: 'otra@correo.com' })
        .expect(302);
      const login = await agente
        .post('/login')
        .type('form')
        .send(datos)
        .expect(302);

      expect(registro.headers.location).toBe('/panel');
      expect(login.headers.location).toBe('/panel');
      expect(repositorio.filas).toHaveLength(1);
    });
  });

  describe('el menú', () => {
    it('sin sesión ofrece Login y Registro', async () => {
      const { text } = await request(servidor()).get('/').expect(200);

      expect(text).toContain('href="/login"');
      expect(text).toContain('href="/registro"');
      expect(text).not.toContain('href="/panel"');
      expect(text).not.toContain('action="/logout"');
    });

    it('con sesión ofrece Panel, Estaciones y  Salir', async () => {
      const agente = request.agent(servidor());
      await agente.post('/login').type('form').send(datos).expect(302);

      const { text } = await agente.get('/').expect(200);

      expect(text).toContain('href="/panel"');
      expect(text).toContain('href="/estaciones"');
      expect(text).toContain('<form method="post" action="/logout">');
      expect(text).not.toContain('href="/login"');
      expect(text).not.toContain('href="/registro"');
    });
  });
});
