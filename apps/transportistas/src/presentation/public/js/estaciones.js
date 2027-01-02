// Inscribe y desinscribe desde una lista de estaciones, sin recargar la página.

const TIEMPO_MAXIMO_MS = 10000;
const lista = document.getElementById('lista-estaciones');
const mensajeEstado = document.getElementById('mensaje-estado');
const mensajeError = document.getElementById('mensaje-error');

function mostrar(zona, mensaje) {
  mensajeEstado.textContent = '';
  mensajeError.textContent = '';
  zona.textContent = mensaje;
}

function mensajeDeError(error) {
  const estado = error.response?.status;
  if (estado === 401) {
    return 'Tu sesión ha caducado. Recarga la página para volver a entrar.';
  }
  // En estos dos casos el servidor ya explica qué ha pasado
  if (estado === 404 || estado === 503) return error.response.data.message;
  return 'No hemos podido aplicar el cambio. Inténtalo de nuevo en unos minutos.';
}

function pintarBoton(boton, inscrita) {
  const { nombre } = boton.dataset;
  boton.dataset.inscrita = inscrita;
  boton.textContent = inscrita ? 'Desinscribirme' : 'Inscribirme';
  boton.setAttribute(
    'aria-label',
    inscrita ? `Desinscribirme de ${nombre}` : `Inscribirme en ${nombre}`,
  );
  boton.classList.toggle('btn-outline', inscrita);
  boton.classList.toggle('btn-primary', !inscrita);
}

function quitarFila(boton) {
  boton.closest('li').remove();
  document.getElementById('sin-estaciones').hidden = lista.children.length > 0;
  // El foco estaba en el botón que se acaba de quitar
  document.getElementById('mis-estaciones').focus();
}

async function cambiarInscripcion(boton) {
  const { estacionId, nombre } = boton.dataset;
  const inscrita = boton.dataset.inscrita === 'true';

  if (typeof axios === 'undefined') {
    mostrar(
      mensajeError,
      'Ha ocurrido un error a la hora de cambiar de inscripción. Recarga la página e inténtalo de nuevo.',
    );
    return;
  }

  boton.setAttribute('aria-disabled', 'true');
  try {
    await axios({
      method: inscrita ? 'delete' : 'post',
      url: `/estaciones/${estacionId}/inscripcion`,
      timeout: TIEMPO_MAXIMO_MS,
    });
    if ('quitarAlDesinscribir' in lista.dataset) quitarFila(boton);
    else pintarBoton(boton, !inscrita);

    mostrar(
      mensajeEstado,
      inscrita
        ? `Te has desinscrito de ${nombre}.`
        : `Te has inscrito en ${nombre}.`,
    );
  } catch (error) {
    mostrar(mensajeError, mensajeDeError(error));
  } finally {
    boton.removeAttribute('aria-disabled');
  }
}

// Se delega el evento a un solo oyente para toda la lista.
lista.addEventListener('click', (evento) => {
  const boton = evento.target.closest('button');
  if (!boton || boton.getAttribute('aria-disabled') === 'true') return;
  // se usa void para no esperar a la promesa que devuelve el método
  void cambiarInscripcion(boton);
});
