# CicloHub

![UMU](https://img.shields.io/badge/Universidad_de_Murcia-MISum-red?style=flat-square)
![Versión](https://img.shields.io/github/v/tag/I-FJ-I/CicloHub?label=versión&style=flat-square)
![Arquitectura](https://img.shields.io/badge/Arquitectura-Microservicios_%7C_DDD_%7C_Hexagonal-informational?style=flat-square)
![Stack](https://img.shields.io/badge/Stack-NestJS_%7C_React_%7C_Next.js_%7C_React_Native-success?style=flat-square)
[![CI](https://github.com/I-FJ-I/CicloHub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/I-FJ-I/CicloHub/actions/workflows/ci.yml)

Plataforma **Software as a Service (SaaS)** para la gestión integral de sistemas de préstamo de bicicletas en municipios, barrios y entidades urbanísticas, orientada a fomentar la movilidad sostenible.

> **Contexto Académico:** Proyecto común desarrollado en el marco del **Máster Universitario en Ingeniería del Software (MISum)** de la Facultad de Informática de la **Universidad de Murcia**.

---

## Descripción del Proyecto

**CicloHub** permite a distintos organismos gestores (Ayuntamientos, entidades urbanísticas, etc.) administrar de forma totalmente independiente y aislada (*multi-tenant*) sus estaciones de préstamo, flota de bicicletas, usuarios, alquileres, reservas e incidencias de mantenimiento bajo diferentes modalidades de suscripción (**Plan Básico** y **Plan Premium**).

### Actores del Sistema

* **Gestores:** Administran la instancia de su municipio (altas/bajas de estaciones, bicicletas y operarios, validación de solicitudes de alta de usuarios, reactivación de cuentas bloqueadas y supervisión de incidencias).
* **Usuarios:** Consultan estaciones cercanas, reservan bicicletas, realizan alquileres respetando los límites diarios/semanales, reportan desperfectos y consultan sus estadísticas de uso.
* **Operarios:** Gestionan el mantenimiento preventivo y correctivo, atienden incidencias en bicicletas o puntos de anclaje y realizan el rebalanceo/traslado de bicicletas entre estaciones.

### Requisitos Clave y Calidad (NFR)

* **Disponibilidad y Accesibilidad:** Operación 24x7 y conformidad con el nivel **AA de las WCAG 2.2**.
* **Internacionalización:** Soporte multi-idioma desde la primera versión (Español e Inglés).
* **Seguridad y Privacidad:** Desarrollo alineado con **OWASP Top 10**, autenticación mediante **OAuth2 / JWT** y cumplimiento normativo de **LOPD** y **GDPR**.

---

## Arquitectura y Stack Tecnológico

### Implementado (v0.2.0)

| Área | Qué hay |
| --- | --- |
| Backend | Monorepo NestJS con tres aplicaciones: `pasarela` (API HTTP), `estaciones` (microservicio) y `proyectores` (proyecta eventos en vistas de lectura), y las librerías `@app/core`, `@app/messaging-contracts` y `@app/redis`. Arquitectura hexagonal y DDD. |
| Mensajería | Kafka: petición-respuesta pasarela ↔ estaciones (`Transport.KAFKA`) y evento `estaciones.estacion.alta`, que consume `proyectores`. |
| Persistencia | PostgreSQL + PostGIS (TypeORM, un esquema `g_<gestorId>` por gestor) para las estaciones y Redis para la disponibilidad. |
| Calidad | ESLint + Prettier, Jest (unitarios y e2e), SonarQube Cloud. |
| Contenedores | `Dockerfile` multietapa y Docker Compose (desarrollo y entorno completo). |
| CI/CD | GitHub Actions (`ci.yml`, `release.yml`) e imágenes en GitHub Container Registry. |
| API | OpenAPI 3 con `@nestjs/swagger`: Swagger UI en `/api` y documento JSON en `/api-json`. |

### Previsto

El desarrollo del Producto Mínimo Viable (MVP) sigue un enfoque evolutivo e incremental:

* **Backend:**
  * **Runtime & Framework:** Node.js con NestJS.
  * **Diseño y Arquitectura:** Arquitectura Limpia / Hexagonal, Domain-Driven Design (DDD), microservicios orientados a eventos sobre **Kafka** y aplicación de patrones **CQRS** y **Event Sourcing**.
  * **APIs:** módulo de consultas mediante **GraphQL** (la especificación **OpenAPI** de la pasarela ya está implementada).
* **Frontend & Movilidad:**
  * **Web:** Evolución desde arquitectura MVC hacia componentes con **React** y **Next.js**, incorporando capacidades de **PWA** (*Progressive Web App*).
  * **Móvil:** Aplicación híbrida desarrollada con **React Native** (iOS y Android).
* **Arquitectura de Datos:**
  * Persistencia políglota combinando bases de datos **Relacionales** y **NoSQL** adaptadas a los patrones de acceso y consistencia del dominio.
* **Calidad y Pruebas (QA):**
  * **Análisis estático:** ESLint (guía de estilo de Airbnb) y SonarQube.
  * **Testing:** Jest (pruebas unitarias de caja blanca), Stryker (pruebas de mutación), `jest-dom`, Supertest + ficheros `.rest`, Cypress (E2E) y JMeter (rendimiento / métricas APDEX).
* **Prácticas Continuas (DevOps):**
  * Automatización mediante pipelines de Integración Continua (CI) y Despliegue Continuo (CD) en entorno Cloud.

---

## Asignaturas Integradoras del Proyecto

Este repositorio centraliza los artefactos, documentación y código derivados de las asignaturas obligatorias del máster:

| Asignatura | Enfoque en CicloHub |
| :--- | :--- |
| **Gestión Ágil de Proyectos** | Definición de visión, *roadmap*, especificación del MVP, planificación de iteraciones (Scrum/Lean) y gestión de riesgos. |
| **Desarrollo Full-Stack** | Implementación del MVP (Backend NestJS, Microservicios, APIs, Frontend Web/PWA y App React Native). |
| **Arquitectura de Datos** | Modelado conceptual, análisis de patrones de acceso y despliegue de persistencia híbrida (SQL + NoSQL). |
| **Control de Calidad y Pruebas** | Plan de pruebas ágil, análisis con SonarQube, testing unitario, mutación, integración, E2E, rendimiento y regresión. |
| **Prácticas Continuas** | Diseño e implementación de pipelines de CI/CD y arquitectura de despliegue y monitorización en la nube. |

---

## Estructura del Repositorio

```text
CicloHub/
├── .devcontainer/            # Entorno de desarrollo común (Node 24, Docker, GitHub CLI)
├── .githooks/                # Hook de pre-commit (lint:fix)
├── .github/
│   ├── ISSUE_TEMPLATE/       # Plantillas de issue: bug, enhancement, library, documentation
│   ├── workflows/            # ci.yml, release.yml, ai-review.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── apps/
│   ├── pasarela/             # API Gateway HTTP (puerto 3000) con Swagger en /api
│   ├── estaciones/           # Microservicio de estaciones (Kafka + PostgreSQL; HTTP de salud en 3001)
│   └── proyectores/          # Consume eventos de Kafka y mantiene la disponibilidad en Redis (3002)
├── libs/
│   ├── core/                 # Bloques comunes de DDD (@app/core)
│   ├── messaging-contracts/  # Patrones, contratos y eventos (@app/messaging-contracts)
│   └── redis/                # Cliente y claves de Redis (@app/redis)
├── test/                     # Configuración de los tests de integración
├── request/                  # Ficheros .rest para pruebas manuales (REST Client)
├── scripts/                  # crear-topics.mjs (topics de Kafka)
├── Dockerfile                # Imagen multietapa de las tres apps (--build-arg APP=…)
├── docker-compose.dev.yml    # Kafka, Redis y PostgreSQL/PostGIS, para desarrollar con npm.
├── docker-compose.yml        # Entorno completo en contenedores
└── README.md
```

> El frontend web, la app móvil y la documentación de arquitectura se añadirán en iteraciones posteriores.

---

## Primeros Pasos (Setup Inicial)

### Hook de pre-commit

Antes de cada commit se ejecuta `npm run lint:fix` (ESLint + Prettier) y se re-añaden los ficheros corregidos. El Dev Container lo activa solo; sin Dev Container, ejecútalo una vez:

```bash
git config core.hooksPath .githooks
```

Un hook local se puede saltar con `--no-verify`: la barrera real es el job `lint` del CI.

### Entorno de desarrollo (Dev Container)

Todo el equipo trabaja en el mismo entorno: **Node 24**, npm, Docker y GitHub CLI dentro de un contenedor definido en [`.devcontainer/devcontainer.json`](.devcontainer/devcontainer.json).

1. Requisitos en el equipo: **Docker Desktop** y **VS Code** con la extensión **Dev Containers** (`ms-vscode-remote.remote-containers`).
2. Abre la carpeta del repositorio y ejecuta *Dev Containers: Reopen in Container*.
3. La primera vez se descarga la imagen; después, si existe `package-lock.json`, se ejecuta `npm ci` automáticamente.

> Sin Dev Container: usa la versión de Node indicada en [`.nvmrc`](.nvmrc) (`nvm use`).

### Arrancar en local

```bash
cp .env.example .env
npm run infra:up                        # Kafka (:9092), Redis (:6379), PostgreSQL PostGIS (:5432) y topics
npm run start:proyectores               # → :3002 (disponibilidad en Redis)
npm run start:estaciones                # → :3001
npm run start:pasarela                  # pasarela → :3000
curl localhost:3000/estaciones/health   # pasarela → Kafka → estaciones
```

Pruebas manuales de los endpoints en `request/` (extensión REST Client).

### Variables de entorno

Se leen de `.env` si existe (copia de [`.env.example`](.env.example)):

| Variable | Por defecto | Para qué |
| --- | --- | --- |
| `KAFKA_BROKERS` | `localhost:9092` | Brokers de Kafka separados por comas. En Docker Compose es `kafka:9092`. |
| `REDIS_URL` | `redis://localhost:6379` | Redis de la disponibilidad (`estaciones` y `proyectores`). En Docker Compose es `redis://redis:6379`. |
| `POSTGRES_HOST` | `localhost` | Host de PostgreSQL (opcional). En Docker Compose es `postgres`. |
| `POSTGRES_USER` | — | Usuario de PostgreSQL de `estaciones` (obligatoria). |
| `POSTGRES_PASSWORD` | — | Contraseña (obligatoria). |
| `POSTGRES_DB` | — | Base de datos (obligatoria). |
| `POSTGRES_PORT` | `5432` | Puerto del host donde `docker-compose.dev.yml` publica PostgreSQL y al que se conecta la aplicación. |
| `PORT` | `3000` (pasarela) | Puerto HTTP de la pasarela. |

### Scripts útiles

| Script | Qué hace |
| --- | --- |
| `npm run lint` / `lint:fix` | ESLint + Prettier (el segundo corrige). |
| `npm run test:integration` | Tests de integración contra Redis y PostgreSQL/PostGIS reales (se debe haber lanzado antes `npm run infra:up`). |
| `npm run typecheck` | Comprobación de tipos con `tsc --noEmit`. |
| `npm test` / `test:cov` | Tests unitarios con Jest (con cobertura). |
| `npm run test:e2e` | Tests e2e de `pasarela`, `estaciones` y `proyectores`. |
| `npm run build` | Compila las tres apps en `dist/`. |
| `npm run infra:up` / `infra:down` | Levanta o para Kafka, Redis y PostgreSQL de desarrollo y crea los topics. |
| `npm run sonar` | Análisis con un SonarQube local en `localhost:9000` (necesita `SONAR_TOKEN`). |
| `npm run start:<app>` | «Arranca pasarela, estaciones o proyectores en modo watch |

### Levantar todo con Docker

Hay dos ficheros de Compose:

| Fichero | Para qué |
| --- | --- |
| `docker-compose.dev.yml` | Desarrollar con npm: Kafka, Redis y PostgreSQL/PostGIS en `localhost` (`npm run infra:up`). |
| `docker-compose.yml` | Entorno completo en contenedores: Kafka, Redis, PostgreSQL/PostGIS, creación de topics y las apps. |

```bash
npm run infra:down                         # si tienes levantada la infraestructura de desarrollo
docker compose up -d --build --wait        # construye las imágenes y espera a que todo esté sano
docker compose ps -a                       # kafka, redis, postgres, proyectores, estaciones y pasarela (healthy); crear-topics Exited (0)
curl localhost:3000/health                 # {"status":"UP"}
curl localhost:3000/estaciones/health      # pasarela → Kafka → estaciones
docker compose down -v                     # parar y borrar
```

* **Imágenes:** un solo [`Dockerfile`](Dockerfile) multietapa para las tres apps (`--build-arg APP=pasarela|estaciones`). La imagen final usa `node:24-slim`, se ejecuta con un usuario sin privilegios de root y tiene un `HEALTHCHECK` contra `/health`.
* **Topics:** el servicio `crear-topics` ejecuta `scripts/crear-topics.mjs` (el mismo script que `npm run infra:up`) antes de arrancar las apps. La creación automática de topics de Kafka está desactivada.
* **Kafka** no se publica en el equipo: las apps lo encuentran como `kafka:9092` dentro de la red de Compose. Solo se expone la pasarela, en el puerto `3000`.
* **No escales la pasarela** (`--scale pasarela=2`): mira el aviso de abajo.

**Una sola réplica de la pasarela.** La pasarela pide a `estaciones` con petición-respuesta de NestJS sobre Kafka, y cada respuesta llega a la partición del topic `<patrón>.reply` que tiene asignada la réplica que preguntó. Los topics `*.reply` tienen **una partición**, así que solo puede haber **una pasarela** a la vez: con dos, la que se queda sin partición responde 503 a los 3 s.

Para tener más de una réplica haría falta:

1. Crear los topics `*.reply` con, como mínimo, una partición por réplica (`numPartitions` en `scripts/crear-topics.mjs`, o `kafka-topics.sh --alter` si ya existen).

2. Si se amplían topics que ya existen, reiniciar también `estaciones` (su productor guarda los metadatos con la partición antigua).

3. Mantener réplicas ≤ particiones al escalar (p. ej. en el Deployment de Kubernetes).

Alternativas descartadas: un grupo de consumidores por réplica (todas reciben todas las respuestas y se acumulan grupos) o sacar la petición-respuesta de Kafka.

### Endpoints disponibles (pasarela, `localhost:3000`)

| Método y ruta | Qué hace |
| --- | --- |
| `GET /health` | Salud de la pasarela. |
| `GET /estaciones/health` | Salud de `estaciones` a través de Kafka. |
| `POST /estaciones` | Alta de una estación (valida el límite del plan del gestor). |
| `GET /estaciones?gestorId=<uuid>` | Listado de las estaciones de un gestor. |
| `GET /estaciones/:id?gestorId=<uuid>` | Detalle de una estación. |
| `GET /estaciones/:id/disponibilidad?gestorId=<uuid>` | Disponibilidad de una estación: `bicis`, `libres` y `estado` (vista en Redis que mantiene `proyectores`; consistencia eventual). |
| `GET /estaciones/:id/bicicletas?gestorId=<uuid>` | Bicicletas que están en una estación, por código. |
| `POST /bicicletas` | Alta de una bicicleta en una estación (código único por gestor, huecos libres y límite del plan). |
| `GET /bicicletas/:id?gestorId=<uuid>` | Detalle de una bicicleta. |

Ejemplos listos para ejecutar en [`request/estaciones.rest`](request/estaciones.rest), [`request/bicicletas.rest`](request/bicicletas.rest) y [`request/salud.rest`](request/salud.rest).

> El `gestorId` va en la petición hasta que la pasarela valide el JWT.

### Documentación de la API (OpenAPI / Swagger)

Con la pasarela arrancada:

* **Swagger UI:** <http://localhost:3000/api>, para ver y probar los endpoints.
* **Documento OpenAPI (JSON):** <http://localhost:3000/api-json>, para importarlo en Postman o generar clientes.

La configuración está en [`apps/pasarela/src/infrastructure/config/openapi.ts`](apps/pasarela/src/infrastructure/config/openapi.ts) (título, versión de la API y etiquetas `salud`, `estaciones` y `bicicletas`).

**Al añadir un endpoint:**

1. Documenta los DTO con comentarios JSDoc y `@example`: el plugin de `@nestjs/swagger` (activado en `nest-cli.json`) genera el esquema a partir de los tipos, los decoradores de `class-validator` y esos comentarios.
2. En el controlador, describe la operación y sus respuestas con `@ApiOperation`, `@ApiOkResponse` / `@ApiCreatedResponse` y las de error (`@ApiBadRequestResponse`, `@ApiNotFoundResponse`…).
3. Sube la versión en `setVersion(...)` cuando cambie la API pública, en línea con la etiqueta de `release.yml`.

> El esquema de seguridad `jwt` (*Bearer*) ya está declarado, pero ningún endpoint lo exige todavía: el `gestorId` va en la petición hasta que la pasarela valide el JWT.

### Base de datos de estaciones y bicicletas

Las estaciones y las bicicletas se guardan en PostgreSQL con PostGIS, que se levanta junto al resto de la infraestructura de desarrollo. Los datos sobreviven a reiniciar `estaciones` y a `npm run infra:down`; solo `down -v` los borra.

Cada gestor tiene su propio esquema `g_<UUID sin guiones>` con sus tablas `estaciones`, `bicicletas` y `limites_plan`; cada operación fija `SET LOCAL search_path` dentro de una transacción, así que un gestor no puede ver los datos de otro. El esquema, las tablas y los índices se crean en la primera operación de cada gestor.

La **disponibilidad** no está en PostgreSQL: `proyectores` la mantiene en Redis a partir del evento `estaciones.estacion.alta` (consistencia eventual). Todavía no tiene en cuenta las bicicletas: el alta publica `estaciones.bicicleta.alta`, pero `proyectores` aún no lo consume.

**La base de datos necesita PostGIS ya instalado.** La imagen de desarrollo (`postgis/postgis`) lo trae; en otros entornos, un administrador debe instalarlo antes de arrancar `estaciones`.

```bash
npm run infra:up                       # Kafka, Redis y PostgreSQL
npm run test:integration               # tests contra Redis y PostgreSQL reales
docker compose -f docker-compose.dev.yml down -v   # parar y borrar los datos
```

---

## Integración y Entrega Continua

**`ci.yml`** se ejecuta en cada PR y en cada push a `main`:

```text
lint (ESLint + tipos) → test-unit (unitarios + e2e, informe JUnit) → test-integration (Redis y PostgreSQL reales)
                                                                   → quality (SonarQube Cloud, informativo)
                                                                   → build → smoke (entorno completo con Docker Compose)
```

`smoke` levanta `docker-compose.yml` y comprueba `/health`, la salud de `estaciones` por Kafka, un alta de extremo a extremo (201) y que la disponibilidad de esa estación aparece en Redis y se puede consultar por HTTP.

`main` está protegida: hace falta PR, la aprobación de un Code Owner y los checks `lint`, `test-unit` y `build` en verde.

**`release.yml`** pasa los tests y publica las imágenes en GitHub Container Registry en cada push a `main` (etiquetas `sha-<commit>` y `latest`) y al subir una etiqueta semántica (`X.Y.Z`, `X.Y` y `X`):

```bash
git switch main && git pull
git tag v0.2.0
git push origin v0.2.0
```

Imágenes:

* `ghcr.io/i-fj-i/ciclohub-pasarela:<versión>`
* `ghcr.io/i-fj-i/ciclohub-estaciones:<versión>`
* `ghcr.io/i-fj-i/ciclohub-proyectores:<versión>`

La Release de GitHub se crea a mano desde la etiqueta (*Releases › Draft a new release*).

**`ai-review.yml`** añade una revisión automática del PR con IA.

---

## Versiones

| Versión | Qué incluye |
| --- | --- |
| `v0.1.0` | Pasarela y estaciones por Kafka; alta, listado y detalle de estaciones (en memoria); CI con `smoke` y publicación en GHCR. |
| `v0.2.0` | Estaciones en PostgreSQL + PostGIS (esquema por gestor); evento de alta por Kafka; app `proyectores` con la disponibilidad en Redis; `GET /estaciones/:id/disponibilidad`; OpenAPI/Swagger; job `test-integration`. |

Notas de cada versión en [Releases](https://github.com/I-FJ-I/CicloHub/releases).

---

## Equipo de Desarrollo

* **Francisco José Gil Gil** *<fj.gilgil@um.es>*
* **Jiahui Lin** *<jiahui.lin@um.es>*
* **Washington Jesús Sánchez Pardo** *<wjesus.sanchez@um.es>*
* **Inmaculada Álvarez Donaire** *<inmaculada.alvarez@um.es>*
