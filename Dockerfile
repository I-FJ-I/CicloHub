# syntax=docker/dockerfile:1
# Imagen de una app del monorepo. Uso: docker build --build-arg APP=pasarela -t ciclohub-pasarela .

# ---- Etapa 1: build ----
FROM node:24 AS build
ARG APP
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY apps ./apps
COPY libs ./libs
RUN npm run "build:${APP}" \
    && npm prune --omit=dev

# ---- Etapa auxiliar: crear los topics de Kafka (solo la usa docker-compose.yml) ----
# No compila nada: solo las dependencias de producción (kafkajs), el script y los contratos.
FROM node:24-slim AS topics
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY libs/messaging-contracts/src ./libs/messaging-contracts/src
COPY scripts ./scripts
USER node
CMD ["node", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "--disable-warning=TimeoutNegativeWarning", "scripts/crear-topics.mjs"]

# ---- Etapa auxiliar: json-server con los datos de transportistas (solo la usa docker-compose.yml) ----
FROM node:24-slim AS datos
WORKDIR /app
RUN npm install --global --ignore-scripts json-server@0.17.4
COPY scripts/preparar-datos-transportistas.mjs ./scripts/
COPY --chown=node apps/transportistas/data ./apps/transportistas/data
USER node
EXPOSE 3004
CMD ["sh", "-c", "node scripts/preparar-datos-transportistas.mjs && exec json-server --host 0.0.0.0 --port 3004 apps/transportistas/data/db.json"]

# ---- Etapa 2: runtime ----
FROM node:24-slim
ARG APP
ENV NODE_ENV=production \
    APP=${APP}
WORKDIR /app
# La aplicacion se ejecuta en el espacio de usuario
RUN useradd --system --uid 1001 app
COPY --from=build --chown=app /app/package.json ./
COPY --from=build --chown=app /app/node_modules ./node_modules
COPY --from=build --chown=app /app/dist/apps/${APP} ./dist
USER app
EXPOSE 3000
# node:24-slim no trae curl: usamos el fetch nativo de Node
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=5 \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/main.js"]