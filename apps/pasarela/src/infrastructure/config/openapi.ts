import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Nombre del esquema de seguridad. Lo usará @ApiBearerAuth(ESQUEMA_JWT)
// en los controladores cuando la pasarela valide el JWT.
export const ESQUEMA_JWT = 'jwt';

// Documentación OpenAPI de la pasarela:
// Swagger UI en /api y el documento JSON en /api-json.
export const configurarOpenApi = (app: INestApplication): void => {
  const config = new DocumentBuilder()
    .setTitle('CicloHub · API de la pasarela')
    .setDescription(
      'API HTTP de CicloHub. La pasarela reenvía cada petición al microservicio ' +
        'estaciones por Kafka (petición-respuesta, 3 s como máximo).',
    )
    // Versión de la API: la de la próxima etiqueta (release.yml, SemVer)
    .setVersion('0.3.0')
    .addTag('salud', 'Estado de la pasarela')
    .addTag('estaciones', 'Alta y consulta de estaciones de un gestor')
    .addTag('bicicletas', 'Alta y consulta de bicicletas de un gestor')
    // Preparado para el JWT: aún no lo exige ningún endpoint
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      ESQUEMA_JWT,
    )
    .build();
  const documento = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documento);
};
