# Cómo contribuir a CicloHub

Gracias por querer colaborar en CicloHub. Esta guía reúne lo que necesitas para proponer un cambio. El resumen del proyecto y su arquitectura están en el [README](README.md).

## 1. Poner en marcha el entorno

Requisitos: **Node 24**, npm y Git. Docker solo hace falta para los tests de integración y para levantar el entorno completo. Puedes usar el Dev Container (`.devcontainer/`): trae Node 24, Docker y GitHub CLI ya configurados. Cómo arrancar la aplicación y las variables de entorno están en el [README](README.md#primeros-pasos-setup-inicial).

```bash
git clone https://github.com/I-FJ-I/CicloHub.git
cd CicloHub
npm ci
```

### Si no eres miembro del equipo: trabajar desde un fork

Las personas externas no tienen permiso de escritura en el repositorio, así que se contribuye desde un *fork*. El resto de la guía es igual.

1. **Haz el fork** desde GitHub: botón *Fork* en la página del repositorio.
2. **Clona tu fork** (no el original) y entra en la carpeta.
3. **Añade el repositorio original como `upstream`**, para poder traer sus cambios:

   ```bash
   git remote add upstream https://github.com/I-FJ-I/CicloHub.git
   git remote -v
   ```

4. **Crea la rama a partir de un `main` actualizado**:

   ```bash
   git fetch upstream
   git switch -c docs/mi-cambio upstream/main
   ```

5. **Mantén la rama al día** mientras la revisión sigue abierta, sin reescribir lo que ya has subido:

   ```bash
   git fetch upstream
   git merge upstream/main
   ```

6. **Sube la rama a tu fork** (`origin`):

   ```bash
   git push -u origin docs/mi-cambio
   ```

7. **Abre el PR desde tu fork hacia `main` del repositorio original** (`I-FJ-I/CicloHub`), con la plantilla y `Closes #N` (apartado 5). Si todavía no hay issue, abre uno antes.

## 2. Hook de pre-commit

Antes de cada commit se ejecuta `npm run lint:fix` (ESLint + Prettier) y se re-añaden los ficheros corregidos. El Dev Container lo activa solo; sin él, ejecútalo una vez:

```bash
git config core.hooksPath .githooks
```

Un hook local se puede saltar con `--no-verify`, así que no sustituye a las comprobaciones del CI.

## 3. Flujo de trabajo

1. **Un issue por cambio.** Abre un issue con la plantilla que corresponda (apartado 5) o elige uno existente. Un PR resuelve un único issue.
2. **Rama a partir de `main`**, con el formato `tipo/descripcion-corta`, por ejemplo `feat/estaciones-postgresql`, `fix/ai-review-lanzamiento` o `docs/contributing`:

   ```bash
   git switch main
   git pull
   git switch -c docs/mi-cambio
   ```

3. **Commits pequeños y con sentido propio**, con el formato del apartado 4: un commit por cada cambio lógico.

4. **Haz push y abre el PR contra `main`**, con la plantilla (apartado 5). Mantén los PR pequeños: cuanto menos toquen, antes se revisan.

## 4. Mensajes de commit

Los commits siguen el formato de *Conventional Commits*:

```text
<tipo>(<ámbito>): <descripción>

[cuerpo opcional]
```

- **Tipo:** obligatorio, de la tabla de abajo.
- **Ámbito:** opcional, entre paréntesis; indica la parte del repositorio que toca.
- **Descripción:** en minúscula, sin punto final. Debe decir qué hace el commit, no cómo.
- **Cuerpo:** opcional, separado por una línea en blanco. Explica el motivo del cambio cuando no es evidente.

### Tipos

| Tipo | Cuándo usarlo | Ejemplo |
| --- | --- | --- |
| `feat` | Funcionalidad nueva. | `feat(pasarela): publicar la documentación openapi en /api` |
| `fix` | Corrección de un error. | `fix(estaciones): POSTGRES_HOST en .env.example` |
| `docs` | Solo documentación (README, guías). | `docs(readme): documentar variables, scripts, endpoints y CI/CD` |
| `refactor` | Reorganizar código sin cambiar su comportamiento. | `refactor(contracts): renombrar AltaEstacionPeticion a DarDeAltaEstacionComando` |
| `test` | Añadir o ajustar tests y peticiones de `request/`. | `test(pasarela): cubrir la configuración de openapi con un test unitario` |
| `chore` | Mantenimiento: dependencias, entorno de desarrollo, ficheros de configuración. | `chore(docker): redis en los entornos de desarrollo y completo` |
| `build` | Imágenes y empaquetado. | `build(docker): añadir dockerfile multietapa sin root con healthcheck` |
| `rev` | Cambios que responden a los comentarios de una revisión. | `rev(proyectores): implementados cambios propuestos en la revisión` |

### Ámbitos

Usa el nombre de la parte que cambias:

| Ámbito | Qué es |
| --- | --- |
| `pasarela`, `estaciones`, `proyectores`, `transportistas` | Las cuatro apps de `apps/`. |
| `contracts`, `core`, `redis` | Librerías de `libs/`. |
| `docker`, `infra`, `devcontainer` | Contenedores, `docker-compose` y entorno de desarrollo. |
| `ci`, `cd`, `ai-review` | Workflows de GitHub Actions. |
| `readme`, `github` | README y ficheros de `.github/` (plantillas, CODEOWNERS). |
| `request` | Peticiones de ejemplo de `request/`. |

Si el cambio no cabe en un único ámbito, omítelo: `docs: añadir CONTRIBUTING.md`.

### Ejemplos del historial

```text
feat(estaciones): uso de postgresql en el módulo
feat(contracts): mensaje estaciones.disponibilidad y su respuesta
fix(ci): reactivar tests unitarios con cobertura e informe JUnit
refactor(redis): extraer el cliente y la clave de redis a la librería @app/redis
test(estaciones): cubrir el adaptador kafka del bus y la traducción de eventos
chore(github): añadir plantilla de issue de documentación
```

### Reglas

- Un commit por cambio lógico; cada commit compila y pasa los tests por sí solo.
- Commits pequeños: si la descripción necesita un «y» para explicarse, probablemente son dos commits.
- El título del PR usa el mismo formato (`tipo(ámbito): descripción`).

## 5. Issues y pull requests

Al crear un issue, GitHub ofrece estas plantillas (`.github/ISSUE_TEMPLATE/`):

| Plantilla | Título | Para qué |
| --- | --- | --- |
| Reporte de Bug | `[BUG] …` | Un error, con pasos para reproducirlo y comportamiento esperado. |
| Nueva funcionalidad | `[FEAT] …` | Una mejora o un endpoint nuevo, con criterios de aceptación. |
| Crear o modificar librerías | `[LIB] …` | Cambios en `libs/` (por ejemplo `@app/core`). |
| Documentación | `[DOCS] …` | Documentación obsoleta, incompleta o que falta. |

El PR sigue la plantilla [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md):

- **Qué hace este PR:** resumen del cambio y `Closes #N` (el número del issue) para que se cierre al fusionar.
- **Cómo lo he probado:** marca si hay tests unitarios nuevos o actualizados y si lo has probado a mano (`curl`, navegador, ficheros de `request/`). Si ninguna de ellas satisface las pruebas realizadas, se pueden adjuntar nuevas entradas.
- **Notas para quien revise:** decisiones discutibles, alternativas descartadas y dudas.

## 6. Comprobaciones antes de abrir el PR

Estas son las comprobaciones del CI (`.github/workflows/ci.yml`). Pásalas en local antes de subir:

| Check | Comando | Qué comprueba |
| --- | --- | --- |
| `lint` | `npm run lint` y `npm run typecheck` | ESLint + Prettier y tipos de TypeScript. `npm run lint:fix` corrige lo que pueda. |
| `test-unit` | `npm run test:cov` y `npm run test:e2e` | Tests unitarios con cobertura y tests e2e. Para solo los unitarios: `npm test`. |
| `test-integration` | `npm run infra:up` y `npm run test:integration` | Tests contra Redis y PostgreSQL/PostGIS reales (necesita Docker). |
| `build` | `npm run build` | Compila `pasarela`, `estaciones`, `proyectores` y `transportistas` en `dist/`. |

El CI ejecuta además `quality` (SonarQube Cloud, informativo) y `smoke` (entorno completo con Docker Compose). Detalles en el [README](README.md#integración-y-entrega-continua).

## 7. Revisión y fusión

`main` está protegida. Para fusionar un PR hacen falta:

- Los checks `lint`, `test-unit` y `build` en verde.
- La aprobación de **un Code Owner**.

Los cambios se fusionan con un commit de fusión (*Merge pull request*), así que no hace falta que reescribas el historial de tu rama. Si la revisión pide cambios, súbelos como commits nuevos a la misma rama.

Los PR desde un fork se revisan igual, pero algunos jobs informativos (como `quality`) no se ejecutan porque los forks no tienen acceso a los secretos del repositorio.

## 8. Diseño del frontend

Se aplica a las vistas de `apps/transportistas`.

### Procedimiento para cada vista nueva

1. **Reutiliza antes de crear:** la plantilla `layout.hbs`, los parciales de `views/partials/` y los componentes de DaisyUI.
2. **Escribe primero el HTML**, semántico y sin estilos: un solo `<h1>`, los títulos en orden y `<button>`, `<nav>`, `<label>`… en lugar de `<div>` genéricos.
3. **Dale estilo empezando por el móvil** y añade después los cambios para escritorio (desde 1024 px).
4. **Valida la accesibilidad** con la lista siguiente.
5. **Anótalo en el PR**, en «Cómo lo he probado»: qué has validado, con qué herramienta y una captura en móvil y en escritorio.

### Validación de accesibilidad

El objetivo es WCAG 2.2, nivel AA. En cada vista nueva o modificada:

- [ ] **HTML:** el [validador del W3C](https://validator.w3.org/#validate_by_input) no da errores. Pega el código fuente que ves en el navegador, no el fichero `.hbs`. Si el servicio está caído, indícalo en el PR y pásalo antes de fusionar.
- [ ] **Revisión automática:** axe DevTools, WAVE o Lighthouse no dan errores, en móvil y en escritorio.
- [ ] **Teclado:** se llega a todo con el tabulador, en un orden lógico y con el foco siempre visible.
- [ ] **Contraste:** al menos 4,5:1 en los textos y 3:1 en textos grandes, iconos y bordes de controles ([comprobador](https://webaim.org/resources/contrastchecker/)).
- [ ] **Móvil:** a 390 px de ancho no hay desplazamiento horizontal.

Las herramientas automáticas solo detectan una parte de los problemas, así que no sustituyen a la prueba con teclado.

### Convenciones de estilo

- **Colores:** solo los del tema `ciclohub`, definido en `styles/tailwind.css`. No escribas códigos de color en las vistas ni en Sass.

  | Color | Uso |
  | --- | --- |
  | `primary` (petróleo) | Textos, botones y pie. |
  | `base-200` (menta) | Fondo de la cabecera y de la portada. |
  | `secondary` (amarillo) | Franjas destacadas. |
  | `accent` (coral) | Dibujos y detalles, nunca textos pequeños. |
  | `success`, `warning`, `error`, `info` | Avisos, siempre acompañados de un texto. |

- **Letras:** Gabarito para los títulos y Figtree para el resto, servidas desde `public/fonts/`.
- **Tailwind y Sass:** Tailwind y DaisyUI para la disposición, los espacios y los componentes; Sass (`styles/modules/`) para lo que no se resuelve con utilidades. No cambies la misma propiedad de un elemento desde los dos sitios.
- **CSS generado:** `public/css/` lo crea `npm run css:build`. No se edita ni se sube al repositorio.
- **Imágenes:** ilustraciones en SVG con la misma paleta, en `public/img/`. Llevan un `alt` que las describa, o `alt=""` si son decorativas.
- **Textos:** cercanos, de tú y con frases cortas. Los mensajes dicen qué ha pasado y qué se puede hacer: «Aún no llevas ninguna bici. Recoge una en cualquiera de tus estaciones», en vez de «No hay registros».
