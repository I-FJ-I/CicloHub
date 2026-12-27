import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { Email } from '../../domain/value-objects/email';
import { NombreTransportista } from '../../domain/value-objects/nombre-transportista';
import { Configuracion } from '../config/configuracion';
import { TransportistasJsonServerRepository } from './transportistas.json-server.repository';

// Configuración inventada: solo sirve para construir el repositorio en los tests.
// El HttpService es falso, así que nadie se conecta a esta dirección.
const CONFIG_DE_PRUEBA = { datosUrl: 'http://datos:3004' } as Configuracion;
const URL_TRANSPORTISTAS = 'http://datos:3004/transportistas';

const fila = {
  id: 7,
  nombre: 'Jesús Sánchez',
  email: 'jesus@ejemplo.com',
  hashContrasena: '$2b$10$hashdeprueba',
};

function crear(http: Partial<Record<'get' | 'post', jest.Mock>>) {
  return new TransportistasJsonServerRepository(
    http as unknown as HttpService,
    CONFIG_DE_PRUEBA,
  );
}

function emailDe(valor: string): Email {
  const r = Email.crear(valor);
  if (!r.ok) throw new Error('email de prueba no válido');
  return r.value;
}

describe('TransportistasJsonServerRepository', () => {
  describe('buscarPorEmail', () => {
    it('pide GET /transportistas con el email como parámetro', async () => {
      const get = jest.fn().mockReturnValue(of({ data: [fila] }));

      await crear({ get }).buscarPorEmail(emailDe('jesus@ejemplo.com'));

      expect(get).toHaveBeenCalledWith(URL_TRANSPORTISTAS, {
        params: { email: 'jesus@ejemplo.com' },
      });
    });

    it('devuelve el transportista de dominio', async () => {
      const get = jest.fn().mockReturnValue(of({ data: [fila] }));

      const t = await crear({ get }).buscarPorEmail(
        emailDe('jesus@ejemplo.com'),
      );

      expect(t?.id).toBe(7);
      expect(t?.nombre.valor).toBe('Jesús Sánchez');
      expect(t?.email.valor).toBe('jesus@ejemplo.com');
      expect(t?.hashContrasena).toBe(fila.hashContrasena);
    });

    it('devuelve null si json-server no encuentra nada', async () => {
      const get = jest.fn().mockReturnValue(of({ data: [] }));

      await expect(
        crear({ get }).buscarPorEmail(emailDe('nadie@correo.com')),
      ).resolves.toBeNull();
    });

    it('lanza un error técnico si json-server falla, sin copiar el error de axios', async () => {
      const get = jest
        .fn()
        .mockReturnValue(throwError(() => new Error('connect ECONNREFUSED')));

      const promesa = crear({ get }).buscarPorEmail(
        emailDe('jesus@ejemplo.com'),
      );

      await expect(promesa).rejects.toThrow(
        'No se pudo usar json-server: connect ECONNREFUSED',
      );
    });

    it('lanza un error técnico si la fila guardada no es válida', async () => {
      const get = jest
        .fn()
        .mockReturnValue(of({ data: [{ ...fila, email: 'roto' }] }));

      await expect(
        crear({ get }).buscarPorEmail(emailDe('jesus@ejemplo.com')),
      ).rejects.toThrow('El transportista 7 guardado no es válido');
    });
  });

  describe('guardar', () => {
    const nuevo = () => {
      const nombre = NombreTransportista.crear('Jesús Sánchez');
      if (!nombre.ok) throw new Error('nombre de prueba no válido');
      return {
        nombre: nombre.value,
        email: emailDe('jesus@ejemplo.com'),
        hashContrasena: fila.hashContrasena,
      };
    };

    it('hace POST /transportistas sin id y devuelve el id asignado', async () => {
      const post = jest.fn().mockReturnValue(of({ data: fila }));

      const t = await crear({ post }).guardar(nuevo());

      expect(post).toHaveBeenCalledWith(URL_TRANSPORTISTAS, {
        nombre: 'Jesús Sánchez',
        email: 'jesus@ejemplo.com',
        hashContrasena: fila.hashContrasena,
      });
      expect(t.id).toBe(7);
    });

    it('lanza un error técnico si json-server falla', async () => {
      const post = jest
        .fn()
        .mockReturnValue(
          throwError(() => new Error('Request failed with status code 500')),
        );

      await expect(crear({ post }).guardar(nuevo())).rejects.toThrow(
        'No se pudo usar json-server: Request failed with status code 500',
      );
    });
  });
});
