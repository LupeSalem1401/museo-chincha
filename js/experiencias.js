/* Módulos interactivos de la Fase 1. Cada bloque solo se activa si la
   página contiene sus elementos. Los datos vienen de js/datos.js. */
(function () {
  'use strict';

  const D = window.DATOS_MUSEO || {};
  const UI = window.MuseoUI;
  const API = window.MuseoAPI;
  const Carrito = window.MuseoCarrito;
  if (!UI || !API || !Carrito) return;

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const esc = UI.escapar;
  const norm = UI.normalizar;

  const PERIODO_POR_CULTURA = { paracas: 'formativo', topara: 'transicion', nazca: 'nazca', chincha: 'reino', inca: 'inca' };
  const NOMBRE_CULTURA = {};
  (D.culturas || []).forEach((c) => { NOMBRE_CULTURA[c.id] = c.corto; });

  document.addEventListener('DOMContentLoaded', () => {
    iniciarExplorador();
    iniciarLineaTiempo();
    iniciarMapa();
    iniciarQuiz();
    iniciarColeccion();
    iniciarCuento();
    iniciarVisitas();
  });

  function avisoApi() {
    return '<div class="aviso pendiente"><span aria-hidden="true">⚙️</span><div><strong>Modo local.</strong> La API del museo no está configurada. Los formularios validan y preparan tu solicitud, pero no se guardan en un servidor.</div></div>';
  }

  function textoParaBusqueda(item) {
    return norm([item.nombre, item.titulo, item.descripcion, item.periodo, item.categoria, item.tipo, item.ubicacion, item.cultura].filter(Boolean).join(' '));
  }

  function indiceContenido() {
    const items = [];
    (D.culturas || []).forEach((c) => {
      items.push({
        id: 'cultura-' + c.id, tipo: 'cultura', categoria: 'Cultura', cultura: c.id,
        periodoId: PERIODO_POR_CULTURA[c.id] || '', titulo: c.nombre, texto: c.descripcion,
        periodo: c.periodo, imagen: c.imagenes[0] ? c.imagenes[0].src : '', alt: c.imagenes[0] ? c.imagenes[0].alt : '', enlace: c.enlace,
        extra: c.ubicacion
      });
    });
    (D.eventos || []).forEach((e) => {
      items.push({
        id: 'evento-' + e.id, tipo: 'evento', categoria: 'Evento histórico', cultura: e.cultura,
        periodoId: e.periodo || '', titulo: e.titulo, texto: e.descripcion,
        periodo: e.fecha, imagen: '', alt: '', enlace: e.enlace, extra: NOMBRE_CULTURA[e.cultura] || ''
      });
    });
    (D.piezas || []).forEach((p) => {
      items.push({
        id: 'pieza-' + p.id, tipo: 'pieza', categoria: p.categoria || 'Pieza', cultura: p.cultura,
        periodoId: PERIODO_POR_CULTURA[p.cultura] || '', titulo: p.nombre, texto: p.descripcion,
        periodo: p.periodo, imagen: p.imagen, alt: p.alt, enlace: 'coleccion.html#' + p.id, extra: 'Pieza ' + p.id,
        pieza: p
      });
    });
    (D.sitios || []).forEach((s) => {
      items.push({
        id: 'sitio-' + s.id, tipo: 'sitio', categoria: 'Sitio arqueológico', cultura: s.cultura,
        periodoId: PERIODO_POR_CULTURA[s.cultura] || '', titulo: s.nombre, texto: s.descripcion,
        periodo: '', imagen: s.imagen, alt: s.alt, enlace: s.enlace, extra: s.distrito
      });
    });
    return items;
  }

  /* ===================== EXPLORADOR ===================== */
  function iniciarExplorador() {
    const cont = $('#explorador');
    if (!cont) return;

    const indice = indiceContenido();
    const buscador = $('#buscador-general');
    const filtroCultura = $('#filtro-cultura');
    const filtroPeriodo = $('#filtro-periodo');
    const filtroCategoria = $('#filtro-categoria');
    const filtroTipo = $('#filtro-tipo');
    const resultados = $('#resultados-busqueda');
    const resumen = $('#resumen-resultados');
    const detalle = $('#detalle-cultura');
    const listaCulturas = $('#lista-culturas');

    if (filtroCultura && !filtroCultura.options.length) {
      filtroCultura.innerHTML = '<option value="">Todas las culturas</option>' + D.culturas.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.nombre) + '</option>').join('');
    }
    if (filtroPeriodo && !filtroPeriodo.options.length) {
      filtroPeriodo.innerHTML = '<option value="">Todos los períodos</option>' + (D.periodos || []).map((p) => '<option value="' + esc(p.id) + '">' + esc(p.nombre + ' · ' + p.rango) + '</option>').join('');
    }
    const categorias = Array.from(new Set(indice.filter((i) => i.tipo === 'pieza').map((i) => i.categoria))).sort();
    if (filtroCategoria && !filtroCategoria.options.length) {
      filtroCategoria.innerHTML = '<option value="">Todas las categorías</option>' + categorias.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
    }

    function mostrarCultura(id) {
      const c = D.culturas.find((x) => x.id === id);
      if (!c || !detalle) return;
      $$('.boton-cultura').forEach((b) => b.setAttribute('aria-current', b.dataset.cultura === id ? 'true' : 'false'));
      detalle.innerHTML =
        '<span class="etiqueta">' + esc(c.sala) + ' · ' + esc(c.periodo) + '</span>' +
        '<h2>' + esc(c.nombre) + '</h2>' +
        '<p>' + esc(c.descripcion) + '</p>' +
        '<img class="imagen-principal" src="' + esc(c.imagenes[0].src) + '" alt="' + esc(c.imagenes[0].alt) + '" loading="lazy">' +
        '<div class="detalle-grid">' +
          '<article><h3>Período</h3><p>' + esc(c.periodoFicha) + '</p></article>' +
          '<article><h3>Ubicación</h3><p>' + esc(c.ubicacion) + '</p></article>' +
          '<article><h3>Sociedad y economía</h3><p>' + esc(c.sociedad) + ' ' + esc(c.economia) + '</p></article>' +
          '<article><h3>Arte y cultura</h3><p>' + esc(c.arte) + '</p></article>' +
          '<article><h3>Religión y cosmovisión</h3><p>' + esc(c.religion) + '</p></article>' +
          '<article><h3>Sitios relacionados</h3><p>' + esc(c.sitios.join(' · ')) + '</p></article>' +
        '</div>' +
        '<div class="galeria-mini">' + c.imagenes.slice(0, 3).map((im) => '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy">').join('') + '</div>' +
        '<p class="fuente"><strong>Legado:</strong> ' + esc(c.legado) + '<br><strong>Fuente:</strong> ' + esc(c.fuente) + '</p>' +
        '<div class="acciones"><a class="btn btn-oro" href="' + esc(c.enlace) + '">Abrir sala completa →</a><a class="btn btn-fantasma" href="linea-tiempo.html">Ver en la línea de tiempo</a><a class="btn btn-fantasma" href="mapa.html">Ver sitios en el mapa</a></div>';
      detalle.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderListaCulturas() {
      if (!listaCulturas) return;
      listaCulturas.innerHTML = D.culturas.map((c) =>
        '<button type="button" class="boton-cultura" data-cultura="' + esc(c.id) + '">' +
          '<img src="' + esc(c.imagenes[0].src) + '" alt="" loading="lazy">' +
          '<span><strong>' + esc(c.nombre) + '</strong><small>' + esc(c.periodo) + '</small></span>' +
        '</button>'
      ).join('');
      listaCulturas.addEventListener('click', (e) => {
        const b = e.target.closest('[data-cultura]');
        if (b) mostrarCultura(b.dataset.cultura);
      });
    }

    function filtrar() {
      if (!resultados) return;
      const q = norm(buscador ? buscador.value : '');
      const cultura = filtroCultura ? filtroCultura.value : '';
      const periodo = filtroPeriodo ? filtroPeriodo.value : '';
      const categoria = filtroCategoria ? filtroCategoria.value : '';
      const tipo = filtroTipo ? filtroTipo.value : '';
      const filtrados = indice.filter((item) => {
        if (cultura && item.cultura !== cultura) return false;
        if (periodo && item.periodoId !== periodo) return false;
        if (categoria && item.categoria !== categoria) return false;
        if (tipo && item.tipo !== tipo) return false;
        if (q && !textoParaBusqueda(item).includes(q)) return false;
        return true;
      });
      if (resumen) resumen.textContent = filtrados.length + ' resultado' + (filtrados.length === 1 ? '' : 's') + ' en el contenido revisado.';
      if (!filtrados.length) {
        resultados.innerHTML = '<div class="estado-vacio"><strong>Sin resultados</strong>Prueba otra palabra, cambia los filtros o revisa las cinco salas del museo.</div>';
        return;
      }
      resultados.innerHTML = filtrados.map((i) => {
        const tipoClase = i.tipo === 'pieza' ? (i.pieza.tipo || 'registro') : '';
        const tipoTexto = i.tipo === 'pieza' ? ({ registro: 'Registro del proyecto', ilustracion: 'Ilustración', mapa: 'Mapa', reconstruccion: 'Reconstrucción' }[i.pieza.tipo] || 'Pieza') : i.categoria;
        return '<article class="ficha-pieza">' +
          (i.imagen ? '<img src="' + esc(i.imagen) + '" alt="' + esc(i.alt) + '" loading="lazy">' : '<div style="height:120px;background:#e6d3a3;display:grid;place-items:center;border-bottom:2px solid var(--oro);font-size:2rem" aria-hidden="true">📜</div>') +
          '<div class="cuerpo"><span class="tipo-etiqueta ' + esc(tipoClase) + '">' + esc(tipoTexto) + '</span>' +
          '<h3>' + esc(i.titulo) + '</h3><p>' + esc(i.texto) + '</p>' +
          '<div class="meta">' + esc([i.periodo, i.extra].filter(Boolean).join(' · ')) + '</div>' +
          (i.tipo === 'cultura'
            ? '<button class="enlace-grabado" type="button" data-ver-cultura="' + esc(i.cultura) + '" style="background:none;border:0;border-bottom:2px solid var(--oro);cursor:pointer;padding:0">Ver ficha →</button>'
            : '<a class="enlace-grabado" href="' + esc(i.enlace) + '">Ver detalle →</a>') +
          '</div></article>';
      }).join('');
      $$('[data-ver-cultura]', resultados).forEach((b) => b.addEventListener('click', () => mostrarCultura(b.dataset.verCultura)));
    }

    [buscador, filtroCultura, filtroPeriodo, filtroCategoria, filtroTipo].forEach((campo) => {
      if (campo) campo.addEventListener(campo === buscador ? 'input' : 'change', UI.debounce(filtrar, 160));
    });
    renderListaCulturas();
    filtrar();

    const inicial = new URLSearchParams(location.search).get('cultura');
    if (inicial && D.culturas.some((c) => c.id === inicial)) mostrarCultura(inicial);
    else if (D.culturas.length) mostrarCultura(D.culturas[0].id);
  }

  /* ===================== LÍNEA DE TIEMPO ===================== */
  function iniciarLineaTiempo() {
    const cont = $('#linea-tiempo');
    if (!cont) return;
    const controles = $('#controles-periodo');
    const lista = $('#eventos-timeline');
    const resumen = $('#resumen-periodo');
    let periodo = 'todos';

    if (controles) {
      controles.innerHTML = '<button type="button" data-periodo="todos" aria-pressed="true">Todos</button>' +
        (D.periodos || []).map((p) => '<button type="button" data-periodo="' + esc(p.id) + '" aria-pressed="false">' + esc(p.nombre) + '<br><small>' + esc(p.rango) + '</small></button>').join('');
      controles.addEventListener('click', (e) => {
        const b = e.target.closest('[data-periodo]');
        if (!b) return;
        periodo = b.dataset.periodo;
        $$('button', controles).forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        render();
      });
    }

    function render() {
      if (!lista) return;
      const eventos = (D.eventos || []).filter((e) => periodo === 'todos' || e.periodo === periodo);
      const p = (D.periodos || []).find((x) => x.id === periodo);
      if (resumen) resumen.textContent = periodo === 'todos'
        ? 'Mostrando todos los acontecimientos documentados en el proyecto. Los períodos pueden superponerse.'
        : (p ? p.nombre + ' · ' + p.rango + '. ' + p.nota : '');
      if (!eventos.length) {
        lista.innerHTML = '<div class="estado-vacio"><strong>Sin acontecimientos en este período</strong>Selecciona otro período o revisa todas las fechas.</div>';
        return;
      }
      lista.innerHTML = eventos.map((e) =>
        '<article class="evento" data-periodo="' + esc(e.periodo) + '">' +
          '<div class="fecha">' + esc(e.fecha) + '</div>' +
          '<h3>' + esc(e.titulo) + '</h3>' +
          '<p>' + esc(e.descripcion) + '</p>' +
          '<span class="etiqueta-cultura">' + esc(NOMBRE_CULTURA[e.cultura] || e.cultura) + '</span> ' +
          '<a class="enlace-grabado" href="' + esc(e.enlace) + '">Ver sala →</a>' +
        '</article>'
      ).join('');
    }
    render();
  }

  /* ===================== MAPA ===================== */
  function iniciarMapa() {
    const cont = $('#mapa-museo');
    if (!cont) return;
    const lista = $('#lista-sitios');
    const ficha = $('#ficha-sitio');
    const conCoords = (D.sitios || []).filter((s) => Number.isFinite(s.lat) && Number.isFinite(s.lng));

    function mostrarSitio(id) {
      const s = D.sitios.find((x) => x.id === id);
      if (!s || !ficha) return;
      const enlaceMapa = Number.isFinite(s.lat)
        ? '<a class="btn btn-oro" target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/?mlat=' + s.lat + '&mlon=' + s.lng + '#map=17/' + s.lat + '/' + s.lng + '">Abrir en OpenStreetMap</a>'
        : '<a class="btn btn-fantasma" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.nombre + ' Chincha Ica Perú') + '">Buscar indicaciones en Google Maps</a>';
      ficha.innerHTML =
        '<img src="' + esc(s.imagen) + '" alt="' + esc(s.alt) + '" loading="lazy">' +
        '<span class="etiqueta">' + esc(s.distrito) + '</span>' +
        '<h2>' + esc(s.nombre) + '</h2>' +
        '<p>' + esc(s.descripcion) + '</p>' +
        '<dl><dt>Cultura</dt><dd>' + esc(NOMBRE_CULTURA[s.cultura] || s.cultura) + '</dd>' +
        '<dt>Ubicación</dt><dd>' + esc(s.precision) + '</dd>' +
        '<dt>Fuente</dt><dd>' + esc(s.fuente) + '</dd></dl>' +
        '<div class="acciones hero-botones" style="margin-top:1rem">' + enlaceMapa + '<a class="btn btn-piedra" href="' + esc(s.enlace) + '">Ver sala →</a></div>';
    }

    if (lista) {
      lista.innerHTML = (D.sitios || []).map((s) =>
        '<li><strong>' + esc(s.nombre) + '</strong><span>' + esc(s.distrito) + '</span><br><button class="enlace-grabado" type="button" data-sitio="' + esc(s.id) + '" style="background:none;border:0;border-bottom:2px solid var(--oro);cursor:pointer;padding:0">Ver ficha →</button></li>'
      ).join('');
      lista.addEventListener('click', (e) => {
        const b = e.target.closest('[data-sitio]');
        if (b) mostrarSitio(b.dataset.sitio);
      });
    }
    if (D.sitios.length) mostrarSitio(D.sitios[0].id);

    if (!window.L) {
      cont.innerHTML = '<div class="estado-vacio" style="margin:1rem"><strong>El mapa no pudo cargarse</strong>La biblioteca Leaflet no está disponible. Las fichas de los sitios siguen funcionando y puedes abrir las indicaciones externas.</div>';
      return;
    }

    if (!conCoords.length) {
      cont.innerHTML = '<div class="estado-vacio" style="margin:1rem"><strong>Sin marcadores verificados</strong>No se colocarán puntos imprecisos. Revisa las fichas y los enlaces de indicaciones.</div>';
      return;
    }

    const mapa = L.map('mapa-museo', { scrollWheelZoom: false }).setView([conCoords[0].lat, conCoords[0].lng], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
    }).addTo(mapa);

    conCoords.forEach((s) => {
      const marcador = L.marker([s.lat, s.lng]).addTo(mapa);
      marcador.bindPopup('<strong>' + esc(s.nombre) + '</strong><br>' + esc(s.descripcion).slice(0, 130) + '…<br><a href="' + esc(s.enlace) + '">Ver sala</a>');
      marcador.on('click', () => mostrarSitio(s.id));
    });
    if (conCoords.length === 1) mapa.setView([conCoords[0].lat, conCoords[0].lng], 15);
    else mapa.fitBounds(conCoords.map((s) => [s.lat, s.lng]), { padding: [30, 30] });
  }

  /* ===================== CUESTIONARIO ===================== */
  function iniciarQuiz() {
    const cont = $('#quiz');
    if (!cont) return;
    const intro = $('#quiz-intro');
    const juego = $('#quiz-juego');
    const resultado = $('#quiz-resultado');
    const progreso = $('#quiz-progreso');
    const enunciado = $('#quiz-pregunta');
    const opciones = $('#quiz-opciones');
    const feedback = $('#quiz-feedback');
    const meta = $('#quiz-meta');
    const btnSiguiente = $('#quiz-siguiente');
    const filtroCultura = $('#quiz-cultura');
    const filtroDificultad = $('#quiz-dificultad');

    if (filtroCultura) {
      filtroCultura.innerHTML = '<option value="">Todas las culturas</option>' + D.culturas.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.nombre) + '</option>').join('');
    }

    let estado = { preguntas: [], indice: 0, puntaje: 0, respuestas: [], modo: 'local', bloqueado: false };

    function iniciar() {
      const cultura = filtroCultura ? filtroCultura.value : '';
      const dificultad = filtroDificultad ? filtroDificultad.value : '';
      let preguntas = D.quiz.filter((q) => (!cultura || q.cultura === cultura) && (!dificultad || q.dificultad === dificultad));
      if (!preguntas.length) {
        intro.innerHTML = '<div class="estado-vacio"><strong>No hay preguntas con esos filtros</strong>Prueba con otra cultura o dificultad.</div>';
        return;
      }
      preguntas = preguntas.sort(() => Math.random() - 0.5).slice(0, 10);
      estado = { preguntas: preguntas, indice: 0, puntaje: 0, respuestas: [], modo: 'local', bloqueado: false };
      intro.hidden = true;
      resultado.hidden = true;
      juego.hidden = false;
      if (API.tieneApi()) prepararApi(preguntas);
      renderPregunta();
    }

    async function prepararApi(preguntasLocales) {
      try {
        const datos = await API.pedir('/preguntas?limit=12');
        const items = (datos && datos.items) || [];
        if (!items.length) return;
        estado.modo = 'api';
        estado.preguntas = items.map((p) => ({
          id: p.id,
          cultura: p.cultura ? (p.cultura.slug || p.cultura) : '',
          dificultad: p.dificultad || '',
          pregunta: p.enunciado,
          opciones: (p.opciones || []).map((o) => o.texto),
          opcionesApi: p.opciones || [],
          explicacion: '',
          correcta: -1
        }));
        renderPregunta();
      } catch (error) {
        estado.modo = 'local';
      }
    }

    function renderPregunta() {
      if (!estado.preguntas.length) return;
      const q = estado.preguntas[estado.indice];
      estado.bloqueado = false;
      if (meta) meta.textContent = 'Pregunta ' + (estado.indice + 1) + ' de ' + estado.preguntas.length + ' · ' + (estado.modo === 'api' ? 'API del museo' : 'Modo local') + ' · ' + (NOMBRE_CULTURA[q.cultura] || 'Todas las culturas');
      if (enunciado) enunciado.textContent = q.pregunta;
      if (progreso) {
        progreso.innerHTML = '<div class="barra"><span style="width:' + Math.round((estado.indice / estado.preguntas.length) * 100) + '%"></span></div>';
        progreso.setAttribute('aria-label', 'Progreso: ' + estado.indice + ' de ' + estado.preguntas.length);
      }
      if (feedback) { feedback.hidden = true; feedback.innerHTML = ''; }
      if (btnSiguiente) btnSiguiente.hidden = true;
      if (opciones) {
        opciones.innerHTML = q.opciones.map((texto, i) =>
          '<button type="button" class="quiz-opcion" data-indice="' + i + '" aria-pressed="false"><span class="letra" aria-hidden="true">' + String.fromCharCode(65 + i) + '</span><span>' + esc(texto) + '</span></button>'
        ).join('');
        $$('.quiz-opcion', opciones).forEach((b) => b.addEventListener('click', () => responder(Number(b.dataset.indice), b)));
      }
    }

    async function responder(indice, boton) {
      if (estado.bloqueado) return;
      estado.bloqueado = true;
      const q = estado.preguntas[estado.indice];
      $$('.quiz-opcion', opciones).forEach((b) => { b.disabled = true; b.setAttribute('aria-pressed', b === boton ? 'true' : 'false'); });
      estado.respuestas.push({ pregunta: q, opcion: indice });
      let correcta = false;
      let explicacion = '';

      if (estado.modo === 'api') {
        try {
          const datos = await API.pedir('/preguntas/' + q.id + '/responder', { method: 'POST', body: { opcionId: q.opcionesApi[indice].id } });
          correcta = Boolean(datos.correcta);
          explicacion = datos.explicacion || 'Respuesta registrada en el servidor.';
          if (datos.opcionCorrectaId) {
            const idx = q.opcionesApi.findIndex((o) => o.id === datos.opcionCorrectaId);
            if (idx >= 0) q.correcta = idx;
          }
        } catch (error) {
          correcta = false;
          explicacion = 'No se pudo verificar la respuesta en el servidor. No se otorga puntaje.';
        }
      } else {
        correcta = indice === q.correcta;
        explicacion = q.explicacion;
      }

      if (correcta) estado.puntaje++;
      $$('.quiz-opcion', opciones).forEach((b, i) => {
        if (i === indice) b.classList.add(correcta ? 'correcta' : 'incorrecta');
        if (!correcta && i === q.correcta) b.classList.add('correcta');
      });
      if (feedback) {
        feedback.hidden = false;
        feedback.className = 'feedback ' + (correcta ? 'ok' : 'no');
        feedback.innerHTML = '<strong>' + (correcta ? '¡Correcto!' : 'Respuesta incorrecta.') + '</strong><br>' + esc(explicacion || '');
      }
      if (btnSiguiente) {
        btnSiguiente.hidden = false;
        btnSiguiente.textContent = estado.indice === estado.preguntas.length - 1 ? 'Ver resultado →' : 'Siguiente pregunta →';
      }
    }

    if (btnSiguiente) {
      btnSiguiente.addEventListener('click', () => {
        if (estado.indice >= estado.preguntas.length - 1) finalizar();
        else { estado.indice++; renderPregunta(); }
      });
    }

    function finalizar() {
      juego.hidden = true;
      resultado.hidden = false;
      const total = estado.preguntas.length;
      const pct = Math.round((estado.puntaje / total) * 100);
      let mensaje = 'Puedes seguir explorando las salas para reforzar lo aprendido.';
      if (pct >= 90) mensaje = '¡Excelente! Dominas el contenido del museo.';
      else if (pct >= 60) mensaje = '¡Buen recorrido! Ya conoces lo esencial del valle.';
      resultado.innerHTML = '<div class="quiz-resultado"><span class="etiqueta">Resultado</span><div class="puntaje">' + estado.puntaje + '/' + total + '</div><p>' + esc(mensaje) + '</p><p><strong>Modo:</strong> ' + (estado.modo === 'api' ? 'API del museo' : 'local, sin guardar en servidor') + '</p><div class="quiz-acciones"><button type="button" class="btn btn-oro" id="quiz-reiniciar">Volver a jugar</button><a class="btn btn-piedra" href="indice.html#salas">Ver las salas</a></div></div>';
      const reiniciar = $('#quiz-reiniciar');
      if (reiniciar) reiniciar.addEventListener('click', () => {
        intro.hidden = false;
        resultado.hidden = true;
      });
      if (estado.modo === 'api') {
        API.pedir('/intentos', {
          method: 'POST',
          body: {
            respuestas: estado.respuestas.map((r) => ({
              preguntaId: r.pregunta.id,
              opcionId: r.pregunta.opcionesApi[r.opcion] ? r.pregunta.opcionesApi[r.opcion].id : null
            }))
          }
        }).catch(() => {});
      }
      resultado.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    $('#quiz-comenzar')?.addEventListener('click', iniciar);
  }

  /* ===================== COLECCIÓN ===================== */
  function iniciarColeccion() {
    const cont = $('#catalogo');
    if (!cont) return;
    const buscador = $('#catalogo-buscar');
    const filtroCultura = $('#catalogo-cultura');
    const filtroCategoria = $('#catalogo-categoria');
    const filtroTipo = $('#catalogo-tipo');
    const resumen = $('#catalogo-resumen');
    const paginacion = $('#catalogo-paginacion');
    const dialogo = $('#dialogo-pieza');
    let pagina = 1;
    const porPagina = 6;

    if (filtroCultura) filtroCultura.innerHTML = '<option value="">Todas las culturas</option>' + D.culturas.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.nombre) + '</option>').join('');
    if (filtroCategoria) {
      const cats = Array.from(new Set(D.piezas.map((p) => p.categoria))).sort();
      filtroCategoria.innerHTML = '<option value="">Todas las categorías</option>' + cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
    }

    function filtradas() {
      const q = norm(buscador ? buscador.value : '');
      return D.piezas.filter((p) => {
        if (filtroCultura && filtroCultura.value && p.cultura !== filtroCultura.value) return false;
        if (filtroCategoria && filtroCategoria.value && p.categoria !== filtroCategoria.value) return false;
        if (filtroTipo && filtroTipo.value && p.tipo !== filtroTipo.value) return false;
        if (q && !norm([p.nombre, p.descripcion, p.cultura, p.material, p.categoria].join(' ')).includes(q)) return false;
        return true;
      });
    }

    function render() {
      const items = filtradas();
      const totalPaginas = Math.max(1, Math.ceil(items.length / porPagina));
      if (pagina > totalPaginas) pagina = totalPaginas;
      const visibles = items.slice((pagina - 1) * porPagina, pagina * porPagina);
      if (resumen) resumen.textContent = items.length + ' pieza' + (items.length === 1 ? '' : 's') + ' o recurso' + (items.length === 1 ? '' : 's') + ' documentado' + (items.length === 1 ? '' : 's') + ' en el catálogo.';
      if (!visibles.length) {
        cont.innerHTML = '<div class="estado-vacio"><strong>Sin resultados</strong>Cambia la búsqueda o los filtros del catálogo.</div>';
        if (paginacion) paginacion.innerHTML = '';
        return;
      }
      cont.innerHTML = visibles.map((p) => {
        const tipo = { registro: 'Registro del proyecto', ilustracion: 'Ilustración', mapa: 'Mapa', reconstruccion: 'Reconstrucción' }[p.tipo] || 'Recurso';
        return '<article class="ficha-pieza" id="' + esc(p.id) + '">' +
          '<img src="' + esc(p.imagen) + '" alt="' + esc(p.alt) + '" loading="lazy">' +
          '<div class="cuerpo"><span class="tipo-etiqueta ' + esc(p.tipo) + '">' + esc(tipo) + '</span>' +
          '<div class="meta">' + esc(p.id) + ' · ' + esc(NOMBRE_CULTURA[p.cultura] || p.cultura) + '</div>' +
          '<h3>' + esc(p.nombre) + '</h3><p>' + esc(p.descripcion) + '</p>' +
          '<div class="meta">' + esc([p.periodo, p.material].filter(Boolean).join(' · ')) + '</div>' +
          '<button type="button" class="enlace-grabado" data-pieza="' + esc(p.id) + '" style="background:none;border:0;border-bottom:2px solid var(--oro);cursor:pointer;padding:0">Ver ficha completa →</button>' +
          '</div></article>';
      }).join('');
      $$('[data-pieza]', cont).forEach((b) => b.addEventListener('click', () => abrirFicha(b.dataset.pieza)));
      if (paginacion) {
        if (totalPaginas <= 1) { paginacion.innerHTML = ''; return; }
        paginacion.innerHTML =
          '<button type="button" data-pagina="' + (pagina - 1) + '"' + (pagina === 1 ? ' disabled' : '') + ' aria-label="Página anterior">←</button>' +
          Array.from({ length: totalPaginas }, (_, i) => '<button type="button" data-pagina="' + (i + 1) + '" aria-current="' + (pagina === i + 1) + '">' + (i + 1) + '</button>').join('') +
          '<button type="button" data-pagina="' + (pagina + 1) + '"' + (pagina === totalPaginas ? ' disabled' : '') + ' aria-label="Página siguiente">→</button>';
        $$('button[data-pagina]', paginacion).forEach((b) => b.addEventListener('click', () => { pagina = Number(b.dataset.pagina); render(); cont.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
      }
    }

    function abrirFicha(id) {
      const p = D.piezas.find((x) => x.id === id);
      if (!p) return;
      if (!dialogo || typeof dialogo.showModal !== 'function') {
        location.href = 'coleccion.html#' + id;
        return;
      }
      const tipo = { registro: 'Registro del proyecto', ilustracion: 'Ilustración', mapa: 'Mapa', reconstruccion: 'Reconstrucción' }[p.tipo] || 'Recurso';
      dialogo.innerHTML = '<button type="button" class="cerrar" aria-label="Cerrar ficha">✕</button>' +
        '<img src="' + esc(p.imagen) + '" alt="' + esc(p.alt) + '">' +
        '<span class="tipo-etiqueta ' + esc(p.tipo) + '">' + esc(tipo) + '</span>' +
        '<h2>' + esc(p.nombre) + '</h2><p>' + esc(p.descripcion) + '</p>' +
        '<dl><dt>ID</dt><dd>' + esc(p.id) + '</dd><dt>Cultura</dt><dd>' + esc(NOMBRE_CULTURA[p.cultura] || p.cultura) + '</dd>' +
        '<dt>Período</dt><dd>' + esc(p.periodo) + '</dd><dt>Material o técnica</dt><dd>' + esc(p.material) + '</dd>' +
        '<dt>Función o contexto</dt><dd>' + esc(p.funcion) + '</dd><dt>Procedencia / fuente</dt><dd>' + esc(p.procedencia) + '</dd>' +
        '<dt>Advertencia</dt><dd>' + esc(p.tipo === 'ilustracion' || p.tipo === 'mapa' ? 'Es un recurso gráfico educativo, no una fotografía de una pieza arqueológica auténtica.' : 'Registro del proyecto; no se certifica autenticidad ni contexto de excavación.') + '</dd></dl>' +
        '<div class="acciones"><a class="btn btn-oro" href="' + esc(D.culturas.find((c) => c.id === p.cultura)?.enlace || 'indice.html') + '">Ver sala →</a><button type="button" class="btn btn-piedra" data-cerrar>Volver al catálogo</button></div>';
      dialogo.querySelector('.cerrar').addEventListener('click', () => dialogo.close());
      const cerrar = dialogo.querySelector('[data-cerrar]');
      if (cerrar) cerrar.addEventListener('click', () => dialogo.close());
      dialogo.showModal();
      if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    }

    [buscador, filtroCultura, filtroCategoria, filtroTipo].forEach((c) => c && c.addEventListener(c === buscador ? 'input' : 'change', UI.debounce(() => { pagina = 1; render(); }, 160)));
    render();
    const hash = location.hash.replace('#', '');
    if (hash && D.piezas.some((p) => p.id === hash)) setTimeout(() => abrirFicha(hash), 100);
  }

  /* ===================== CUENTO ===================== */
  function iniciarCuento() {
    const cont = $('#cuento-interactivo');
    if (!cont) return;
    const escenas = D.cuento.escenas;
    let indice = 0;
    let enPreguntas = false;
    let respuestas = {};
    const visor = $('#escena-visor');
    const puntos = $('#escena-puntos');
    const anterior = $('#escena-anterior');
    const siguiente = $('#escena-siguiente');
    const meta = $('#escena-meta');

    function renderEscena() {
      enPreguntas = false;
      const e = escenas[indice];
      visor.innerHTML =
        '<div class="escena-cuento">' +
          (e.imagen ? '<img src="' + esc(e.imagen) + '" alt="' + esc(e.alt) + '" loading="lazy">' : '<div class="sin-imagen" aria-hidden="true">📖</div>') +
          '<div><span class="etiqueta">Escena ' + (indice + 1) + ' de ' + escenas.length + '</span><h2>' + esc(e.titulo) + '</h2><p>' + esc(e.texto) + '</p>' +
          (e.imagen ? '' : '<p class="fuente">Escena narrada a partir del resumen del proyecto; no se inventa una ilustración.</p>') + '</div>' +
        '</div>';
      if (meta) meta.textContent = 'Escena ' + (indice + 1) + ' de ' + escenas.length + ' · ' + e.titulo;
      if (puntos) puntos.innerHTML = escenas.map((_, i) => '<span class="' + (i === indice ? 'activo' : '') + '" aria-hidden="true"></span>').join('');
      if (anterior) anterior.disabled = indice === 0;
      if (siguiente) siguiente.textContent = indice === escenas.length - 1 ? 'Preguntas de comprensión →' : 'Siguiente escena →';
    }

    function renderPreguntas() {
      enPreguntas = true;
      visor.innerHTML = '<div class="quiz-pregunta"><span class="etiqueta">Comprensión lectora</span><h2>¿Qué aprendiste con Maiti?</h2>' +
        D.cuento.preguntas.map((p, i) =>
          '<fieldset style="border:0;padding:0;margin:1rem 0"><legend style="font-family:Cinzel,serif;font-size:.95rem;text-align:left">' + (i + 1) + '. ' + esc(p.pregunta) + '</legend>' +
          p.opciones.map((o, j) => '<label style="display:flex;gap:.5rem;align-items:center;margin:.35rem 0;font-size:1rem"><input type="radio" name="comprension-' + i + '" value="' + j + '"> ' + esc(o) + '</label>').join('') + '</fieldset>'
        ).join('') +
        '<div class="acciones"><button type="button" class="btn btn-oro" id="corregir-cuento">Corregir respuestas</button><a class="btn btn-piedra" href="' + esc(D.cuento.pdf) + '" download>Descargar cuento PDF</a></div>' +
        '<div id="resultado-cuento" role="status"></div></div>';
      if (meta) meta.textContent = 'Comprensión lectora del cuento';
      if (anterior) anterior.disabled = false;
      if (siguiente) siguiente.textContent = 'Volver al inicio del cuento';
      $('#corregir-cuento').addEventListener('click', () => {
        let bien = 0;
        const explicaciones = [];
        D.cuento.preguntas.forEach((p, i) => {
          const sel = document.querySelector('input[name="comprension-' + i + '"]:checked');
          if (sel && Number(sel.value) === p.correcta) bien++;
          explicaciones.push('<p><strong>' + (i + 1) + '.</strong> ' + esc(p.explicacion) + '</p>');
        });
        const caja = $('#resultado-cuento');
        caja.innerHTML = '<div class="aviso ' + (bien === D.cuento.preguntas.length ? 'ok' : 'pendiente') + '"><div><strong>' + bien + ' de ' + D.cuento.preguntas.length + ' respuestas correctas.</strong>' + explicaciones.join('') + '</div></div>';
        caja.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }

    if (siguiente) siguiente.addEventListener('click', () => {
      if (enPreguntas) { indice = 0; renderEscena(); return; }
      if (indice < escenas.length - 1) { indice++; renderEscena(); }
      else renderPreguntas();
    });
    if (anterior) anterior.addEventListener('click', () => {
      if (enPreguntas) { indice = escenas.length - 1; renderEscena(); return; }
      if (indice > 0) { indice--; renderEscena(); }
    });
    renderEscena();
  }

  /* ===================== TALLERES ===================== */
  function iniciarTalleres() {
    const cont = $('#talleres-catalogo');
    if (!cont) return;
    const form = $('#form-reserva');
    const consulta = $('#form-consulta-reserva');
    const estadoTaller = $('#estado-talleres');
    if (estadoTaller && !API.tieneApi()) estadoTaller.innerHTML = avisoApi();

    cont.innerHTML = D.talleres.map((t) =>
      '<article class="tablilla"><div class="tablilla-cuerpo">' +
        '<div class="meta">' + esc(t.estado) + '</div><h3>' + esc(t.nombre) + '</h3>' +
        '<p>' + esc(t.descripcion) + '</p>' +
        '<dl class="ficha-datos"><dt>Duración</dt><dd>' + esc(t.duracion || 'Por confirmar') + '</dd>' +
        '<dt>Fecha</dt><dd>' + esc(UI.fechaLegible(t.fecha)) + ' · ' + esc(t.horario || 'Por confirmar') + '</dd>' +
        '<dt>Precio</dt><dd>' + (t.precio != null ? esc(t.moneda + ' ' + t.precio) : 'Por confirmar') + '</dd>' +
        '<dt>Cupos</dt><dd>No confirmados en el sitio</dd>' +
        '<dt>Lugar</dt><dd>' + esc(t.lugar) + '</dd></dl>' +
        '<p class="fuente">' + esc(t.nota) + '</p>' +
        '<button type="button" class="btn btn-oro" data-solicitar="' + esc(t.id) + '">Solicitar información / reserva</button>' +
      '</div></article>'
    ).join('');

    $$('[data-solicitar]', cont).forEach((b) => b.addEventListener('click', () => {
      if (form) {
        const sel = form.querySelector('[name="taller"]');
        if (sel) sel.value = b.dataset.solicitar;
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const nombre = form.querySelector('[name="nombre"]');
        if (nombre) nombre.focus();
      }
    }));

    if (form) {
      const tallerSel = form.querySelector('[name="taller"]');
      if (tallerSel) tallerSel.innerHTML = D.talleres.map((t) => '<option value="' + esc(t.id) + '">' + esc(t.nombre) + '</option>').join('');
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datos = Object.fromEntries(new FormData(form).entries());
        const valido = validarFormulario(form, {
          nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre completo.',
          email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Escribe un correo válido.',
          telefono: (v) => v.replace(/[^\d+]/g, '').length >= 6 || 'Escribe un teléfono de contacto.'
        });
        if (!valido) return;
        const taller = D.talleres.find((t) => t.id === datos.taller) || D.talleres[0];
        const sb = form.querySelector('[type="submit"]');
        if (sb) { sb.disabled = true; sb.innerHTML = '<span class="cargando" aria-hidden="true"></span>Enviando…'; }
        if (API.tieneApi()) {
          try {
            const resp = await API.pedir('/reservas', { method: 'POST', body: { tallerSlug: datos.taller, nombre: datos.nombre, email: datos.email, telefono: datos.telefono, cantidad: Number(datos.cantidad || 1), notas: datos.notas || '' } });
            mostrarAviso(form, 'ok', '<strong>Solicitud registrada.</strong> Código de seguimiento: <strong>' + esc(resp.codigo || resp.id || '') + '</strong>. Estado inicial: pendiente. El equipo confirmará disponibilidad y fecha.');
            form.reset();
          } catch (error) {
            mostrarAviso(form, 'error', '<strong>No se pudo registrar.</strong> ' + esc(error.message));
          }
        } else {
          const resumen = 'Solicitud de taller: ' + taller.nombre + '\nNombre: ' + datos.nombre + '\nCorreo: ' + datos.email + '\nTeléfono: ' + datos.telefono + '\nCantidad: ' + (datos.cantidad || 1) + '\nNotas: ' + (datos.notas || '');
          mostrarAviso(form, 'pendiente', '<strong>Modo local: la solicitud no se envió ni se guardó en un servidor.</strong> Puedes copiarla y coordinar por WhatsApp. No hay cupo confirmado todavía.<div class="acciones"><a class="btn btn-oro" target="_blank" rel="noopener noreferrer" href="https://wa.me/51981794511?text=' + encodeURIComponent(resumen) + '">Coordinar por WhatsApp</a><button type="button" class="btn btn-piedra" data-copiar="' + esc(resumen) + '">Copiar solicitud</button></div>');
          const copiar = form.querySelector('[data-copiar]');
          if (copiar) copiar.addEventListener('click', () => { navigator.clipboard?.writeText(copiar.dataset.copiar); UI.toast('Solicitud copiada al portapapeles.', 'ok'); });
        }
        if (sb) { sb.disabled = false; sb.textContent = 'Enviar solicitud'; }
      });
    }

    if (consulta) {
      consulta.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datos = Object.fromEntries(new FormData(consulta).entries());
        const valido = validarFormulario(consulta, {
          codigo: (v) => v.trim().length >= 3 || 'Escribe el código de tu solicitud.',
          email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Escribe el correo usado en la reserva.'
        });
        if (!valido) return;
        if (!API.tieneApi()) {
          mostrarAviso(consulta, 'pendiente', '<strong>La consulta de estado requiere la API.</strong> En modo local no existe un servidor donde buscar tu solicitud. Usa el WhatsApp del museo para coordinar.');
          return;
        }
        try {
          const resp = await API.pedir('/reservas/estado?codigo=' + encodeURIComponent(datos.codigo) + '&email=' + encodeURIComponent(datos.email));
          mostrarAviso(consulta, 'ok', '<strong>Estado:</strong> ' + esc(resp.estado) + '. Taller: ' + esc(resp.taller || '') + '. Cantidad: ' + esc(resp.cantidad || 1) + '.');
        } catch (error) {
          mostrarAviso(consulta, 'error', '<strong>No encontrada.</strong> ' + esc(error.message));
        }
      });
    }
  }

  /* ===================== TIENDA ===================== */
  function iniciarTienda() {
    const grid = $('#tienda-productos');
    if (!grid) return;
    const filtros = $('#tienda-filtros');
    const panel = $('#carrito-panel');
    const botonCarrito = $('#abrir-carrito');
    const contador = $('#contador-carrito');
    const listaCarrito = $('#carrito-items');
    const total = $('#carrito-total');
    const formPedido = $('#form-pedido');
    const aviso = $('#tienda-aviso');
    let categoria = '';

    if (aviso && !API.tieneApi()) aviso.innerHTML = avisoApi();

    if (filtros) {
      const cats = Array.from(new Set(D.productos.map((p) => p.categoria)));
      filtros.innerHTML = '<button type="button" class="chip activo" data-categoria="" aria-pressed="true">Todos</button>' + cats.map((c) => '<button type="button" class="chip" data-categoria="' + esc(c) + '" aria-pressed="false">' + esc(c) + '</button>').join('');
      filtros.addEventListener('click', (e) => {
        const b = e.target.closest('[data-categoria]');
        if (!b) return;
        categoria = b.dataset.categoria;
        $$('button', filtros).forEach((x) => { x.classList.toggle('activo', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        render();
      });
    }

    function render() {
      const items = D.productos.filter((p) => !categoria || p.categoria === categoria);
      grid.innerHTML = items.map((p) =>
        '<article class="producto-card"><img src="' + esc(p.imagen) + '" alt="' + esc(p.alt) + '" loading="lazy">' +
        '<div class="cuerpo"><span class="tipo-etiqueta">' + esc(p.categoria) + '</span><h3>' + esc(p.nombre) + '</h3><p>' + esc(p.descripcion) + '</p>' +
        '<div class="precio">' + (p.precio != null ? esc('S/ ' + p.precio) : 'Precio por confirmar') + '</div>' +
        '<div class="meta">Disponibilidad: ' + (p.disponible === true ? 'disponible' : p.disponible === false ? 'no disponible' : 'por confirmar') + '</div>' +
        '<button type="button" class="btn btn-oro" data-agregar="' + esc(p.id) + '">Añadir al carrito</button></div></article>'
      ).join('');
      $$('[data-agregar]', grid).forEach((b) => b.addEventListener('click', () => {
        Carrito.agregar(b.dataset.agregar, 1);
        UI.toast('Producto añadido al carrito. El pedido se confirma al finalizar.', 'ok');
        abrirCarrito();
      }));
    }

    function renderCarrito() {
      const items = Carrito.leer();
      const n = items.reduce((s, i) => s + i.cantidad, 0);
      if (contador) contador.textContent = n;
      if (!listaCarrito) return;
      if (!items.length) {
        listaCarrito.innerHTML = '<div class="estado-vacio"><strong>Tu carrito está vacío</strong>Añade productos del catálogo. Los precios se confirman con el equipo; no hay pagos en línea.</div>';
        if (total) total.textContent = 'Total: por confirmar';
        return;
      }
      listaCarrito.innerHTML = items.map((i) => {
        const p = D.productos.find((x) => x.id === i.id);
        if (!p) return '';
        return '<div class="carrito-item"><img src="' + esc(p.imagen) + '" alt=""><div><h3>' + esc(p.nombre) + '</h3><small>' + (p.precio != null ? esc('S/ ' + p.precio) : 'Precio por confirmar') + '</small><div class="cantidad"><button type="button" data-menos="' + esc(i.id) + '" aria-label="Quitar una unidad">−</button><span aria-label="Cantidad">' + i.cantidad + '</span><button type="button" data-mas="' + esc(i.id) + '" aria-label="Añadir una unidad">+</button></div></div><button type="button" data-quitar="' + esc(i.id) + '" aria-label="Eliminar producto">✕</button></div>';
      }).join('');
      if (total) {
        const conPrecio = items.every((i) => { const p = D.productos.find((x) => x.id === i.id); return p && p.precio != null; });
        total.innerHTML = conPrecio
          ? 'Total: S/ ' + items.reduce((s, i) => { const p = D.productos.find((x) => x.id === i.id); return s + p.precio * i.cantidad; }, 0).toFixed(2)
          : 'Subtotal y total: por confirmar con el equipo.<br><small>No se inventan precios ni se procesa un pago.</small>';
      }
      $$('[data-mas]', listaCarrito).forEach((b) => b.addEventListener('click', () => { const it = Carrito.leer().find((i) => i.id === b.dataset.mas); Carrito.cambiar(b.dataset.mas, (it ? it.cantidad : 0) + 1); }));
      $$('[data-menos]', listaCarrito).forEach((b) => b.addEventListener('click', () => { const it = Carrito.leer().find((i) => i.id === b.dataset.menos); Carrito.cambiar(b.dataset.menos, (it ? it.cantidad : 0) - 1); }));
      $$('[data-quitar]', listaCarrito).forEach((b) => b.addEventListener('click', () => Carrito.quitar(b.dataset.quitar)));
    }

    function abrirCarrito() {
      if (!panel) return;
      panel.classList.add('abierto');
      panel.setAttribute('aria-hidden', 'false');
      botonCarrito?.setAttribute('aria-expanded', 'true');
      renderCarrito();
      panel.querySelector('button, a, input')?.focus();
    }
    function cerrarCarrito() {
      if (!panel) return;
      panel.classList.remove('abierto');
      panel.setAttribute('aria-hidden', 'true');
      botonCarrito?.setAttribute('aria-expanded', 'false');
    }

    botonCarrito?.addEventListener('click', abrirCarrito);
    $('#cerrar-carrito')?.addEventListener('click', cerrarCarrito);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel?.classList.contains('abierto')) cerrarCarrito(); });
    document.addEventListener('carrito:cambio', renderCarrito);
    $('#preparar-pedido')?.addEventListener('click', () => {
      if (!Carrito.leer().length) { UI.toast('Añade al menos un producto.', 'error'); return; }
      cerrarCarrito();
      formPedido?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      formPedido?.querySelector('[name="nombre"]')?.focus();
    });

    if (formPedido) {
      formPedido.addEventListener('submit', async (e) => {
        e.preventDefault();
        const items = Carrito.leer();
        if (!items.length) { mostrarAviso(formPedido, 'error', 'El carrito está vacío. Añade un producto antes de enviar la solicitud.'); return; }
        const datos = Object.fromEntries(new FormData(formPedido).entries());
        const valido = validarFormulario(formPedido, {
          nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
          email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Escribe un correo válido.',
          telefono: (v) => v.replace(/[^\d+]/g, '').length >= 6 || 'Escribe un teléfono de contacto.'
        });
        if (!valido) return;
        if (API.tieneApi()) {
          try {
            const resp = await API.pedir('/pedidos', { method: 'POST', body: { nombre: datos.nombre, email: datos.email, telefono: datos.telefono, notas: datos.notas || '', items: items.map((i) => ({ productoSlug: i.id, cantidad: i.cantidad })) } });
            mostrarAviso(formPedido, 'ok', '<strong>Solicitud de pedido registrada.</strong> Código: <strong>' + esc(resp.codigo || resp.id || '') + '</strong>. Estado: pendiente. El equipo confirmará precios, disponibilidad y forma de entrega. No se ha procesado ningún pago.');
            Carrito.vaciar();
            formPedido.reset();
          } catch (error) {
            mostrarAviso(formPedido, 'error', '<strong>No se pudo registrar el pedido.</strong> ' + esc(error.message));
          }
        } else {
          const lineas = items.map((i) => { const p = D.productos.find((x) => x.id === i.id); return '- ' + (p ? p.nombre : i.id) + ' × ' + i.cantidad; }).join('\n');
          const texto = 'Solicitud de pedido — Tienda HA\n' + lineas + '\nNombre: ' + datos.nombre + '\nCorreo: ' + datos.email + '\nTeléfono: ' + datos.telefono + '\nNotas: ' + (datos.notas || '');
          mostrarAviso(formPedido, 'pendiente', '<strong>Modo local: el pedido no se envió ni se guardó en un servidor.</strong> Los precios no están confirmados. Coordina con el equipo para completar la compra.<div class="acciones"><a class="btn btn-oro" target="_blank" rel="noopener noreferrer" href="https://wa.me/51981794511?text=' + encodeURIComponent(texto) + '">Coordinar por WhatsApp</a><button type="button" class="btn btn-piedra" data-copiar-pedido>Copiar pedido</button></div>');
          const copiar = formPedido.querySelector('[data-copiar-pedido]');
          if (copiar) copiar.addEventListener('click', () => { navigator.clipboard?.writeText(texto); UI.toast('Pedido copiado.', 'ok'); });
        }
      });
    }

    render();
    renderCarrito();
  }

  /* ===================== LIBRO DE VISITAS ===================== */
  function iniciarVisitas() {
    const form = $('#form-opinion');
    if (!form) return;
    const lista = $('#opiniones-aprobadas');
    const aviso = $('#opiniones-aviso');
    if (aviso && !API.tieneApi()) aviso.innerHTML = avisoApi();

    async function cargar() {
      if (!lista) return;
      if (!API.tieneApi()) {
        lista.innerHTML = '<div class="estado-vacio"><strong>Las opiniones públicas necesitan moderación</strong>Cuando el backend esté configurado, aquí aparecerán solo los comentarios aprobados. En modo local no se publica nada automáticamente.</div>';
        return;
      }
      lista.innerHTML = '<p><span class="cargando" aria-hidden="true"></span>Cargando opiniones aprobadas…</p>';
      try {
        const datos = await API.pedir('/opiniones?limit=8');
        const items = (datos && datos.items) || [];
        if (!items.length) {
          lista.innerHTML = '<div class="estado-vacio"><strong>Todavía no hay opiniones aprobadas</strong>Tu comentario quedará pendiente hasta que el equipo lo revise.</div>';
          return;
        }
        lista.innerHTML = items.map((o) =>
          '<article class="timeline-item"><div class="timeline-fecha">' + esc(UI.fechaLegible(o.creadaEn)) + (o.valoracion ? ' · ' + '★'.repeat(o.valoracion) : '') + '</div><h3>' + esc(o.nombre || 'Visitante') + '</h3><p>' + esc(o.comentario) + '</p></article>'
        ).join('');
      } catch (error) {
        lista.innerHTML = '<div class="aviso error" role="status">No se pudieron cargar las opiniones. ' + esc(error.message) + '</div>';
      }
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const datos = Object.fromEntries(new FormData(form).entries());
      if (datos.sitio_web) { mostrarAviso(form, 'error', 'No se pudo enviar. Intenta de nuevo.'); return; }
      const valido = validarFormulario(form, {
        comentario: (v) => v.trim().length >= 8 || 'Escribe un comentario de al menos 8 caracteres.',
        email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Si escribes correo, debe ser válido.'
      });
      if (!valido) return;
      const sb = form.querySelector('[type="submit"]');
      if (sb) { sb.disabled = true; sb.innerHTML = '<span class="cargando" aria-hidden="true"></span>Enviando…'; }
      if (API.tieneApi()) {
        try {
          await API.pedir('/opiniones', { method: 'POST', body: { nombre: datos.nombre || '', comentario: datos.comentario, valoracion: datos.valoracion ? Number(datos.valoracion) : null, email: datos.email || '', sitio_web: datos.sitio_web || '' } });
          mostrarAviso(form, 'ok', '<strong>Gracias por tu opinión.</strong> Quedó pendiente de moderación y no se publicará automáticamente.');
          form.reset();
          cargar();
        } catch (error) {
          mostrarAviso(form, 'error', '<strong>No se pudo enviar.</strong> ' + esc(error.message));
        }
      } else {
        mostrarAviso(form, 'pendiente', '<strong>Modo local: la opinión no se envió ni se guardó.</strong> El formulario está validado, pero la publicación y moderación requieren el backend. No se muestra como si estuviera aprobada.');
      }
      if (sb) { sb.disabled = false; sb.textContent = 'Enviar opinión para moderación'; }
    });
    cargar();
  }

  /* ===================== PROYECTOS DE CONSERVACIÓN ===================== */
  function iniciarProyectos() {
    const cont = $('#proyectos-conservacion');
    if (!cont) return;
    const form = $('#form-colaborar');
    if (form && !API.tieneApi()) {
      const aviso = $('#colaborar-aviso');
      if (aviso) aviso.innerHTML = avisoApi();
    }
    cont.innerHTML = D.proyectos.map((p) =>
      '<article class="tablilla"><div class="tablilla-img"><img src="' + esc(p.imagenes[0].src) + '" alt="' + esc(p.imagenes[0].alt) + '" loading="lazy"></div><div class="tablilla-cuerpo">' +
        '<div class="meta">' + esc(p.estado) + '</div><h3>' + esc(p.nombre) + '</h3><p>' + esc(p.descripcion) + '</p>' +
        '<dl class="ficha-datos"><dt>Objetivos</dt><dd>' + esc(p.objetivos) + '</dd><dt>Actividades</dt><dd>' + esc(p.actividades) + '</dd><dt>Avances</dt><dd>' + esc(p.avances) + '</dd><dt>Fuente</dt><dd>' + esc(p.fuente) + '</dd></dl>' +
        '<button type="button" class="btn btn-oro" data-colaborar="' + esc(p.id) + '">Quiero colaborar</button>' +
      '</div></article>'
    ).join('');

    if (form) {
      const sel = form.querySelector('[name="proyecto"]');
      if (sel) sel.innerHTML = D.proyectos.map((p) => '<option value="' + esc(p.id) + '">' + esc(p.nombre) + '</option>').join('');
      $$('[data-colaborar]', cont).forEach((b) => b.addEventListener('click', () => {
        if (sel) sel.value = b.dataset.colaborar;
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        form.querySelector('[name="nombre"]')?.focus();
      }));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datos = Object.fromEntries(new FormData(form).entries());
        const valido = validarFormulario(form, {
          nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
          email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Escribe un correo válido.',
          mensaje: (v) => v.trim().length >= 10 || 'Cuéntanos brevemente cómo te gustaría colaborar.'
        });
        if (!valido) return;
        if (API.tieneApi()) {
          try {
            await API.pedir('/proyectos/' + encodeURIComponent(datos.proyecto) + '/interes', { method: 'POST', body: { nombre: datos.nombre, email: datos.email, mensaje: datos.mensaje } });
            mostrarAviso(form, 'ok', '<strong>Gracias.</strong> Tu interés quedó registrado. El equipo se pondrá en contacto. No se ha procesado ninguna donación.');
            form.reset();
          } catch (error) {
            mostrarAviso(form, 'error', '<strong>No se pudo registrar.</strong> ' + esc(error.message));
          }
        } else {
          const texto = 'Interés en colaborar — HA\nProyecto: ' + datos.proyecto + '\nNombre: ' + datos.nombre + '\nCorreo: ' + datos.email + '\nMensaje: ' + datos.mensaje;
          mostrarAviso(form, 'pendiente', '<strong>Modo local: no se envió ni se guardó.</strong> Coordina directamente con el equipo. No se simula una donación ni un registro en servidor.<div class="acciones"><a class="btn btn-oro" target="_blank" rel="noopener noreferrer" href="https://wa.me/51981794511?text=' + encodeURIComponent(texto) + '">Coordinar por WhatsApp</a></div>');
        }
      });
    }
  }

  /* ===================== UTILIDADES DE FORMULARIO ===================== */
  function validarFormulario(form, reglas) {
    let valido = true;
    Object.keys(reglas).forEach((nombre) => {
      const campo = form.querySelector('[name="' + nombre + '"]');
      if (!campo) return;
      const resultado = reglas[nombre](campo.value || '');
      const error = campo.parentElement?.querySelector('.error-campo') || (() => {
        const e = document.createElement('div');
        e.className = 'error-campo';
        campo.insertAdjacentElement('afterend', e);
        return e;
      })();
      if (resultado !== true) {
        valido = false;
        campo.setAttribute('aria-invalid', 'true');
        error.textContent = resultado;
      } else {
        campo.removeAttribute('aria-invalid');
        error.textContent = '';
      }
    });
    if (!valido) {
      const primero = form.querySelector('[aria-invalid="true"]');
      primero?.focus();
      mostrarAviso(form, 'error', 'Revisa los campos marcados en rojo. No se envió nada.');
    }
    return valido;
  }

  function mostrarAviso(form, tipo, html) {
    let caja = form.querySelector('.respuesta-formulario');
    if (!caja) {
      caja = document.createElement('div');
      caja.className = 'respuesta-formulario';
      caja.setAttribute('role', 'status');
      caja.setAttribute('aria-live', 'polite');
      form.appendChild(caja);
    }
    caja.innerHTML = '<div class="aviso ' + tipo + '"><div>' + html + '</div></div>';
    caja.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
})();
