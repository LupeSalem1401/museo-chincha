/* Interacciones globales: accesibilidad, navegación y asistente educativo.
   El asistente funciona con una base local revisada. Si MUSEO_CONFIG.apiUrl
   está configurada, intenta usar /asistente del backend y avisa si falla. */
(function () {
  'use strict';

  const UI = window.MuseoUI;
  if (!UI) return;

  document.addEventListener('DOMContentLoaded', () => {
    prepararAccesibilidad();
    inyectarEnlaceAdmin();
    inyectarFondoCartas();
    prepararAsistente();
    prepararEnlacesExternos();
  });

  function prepararAccesibilidad() {
    const destino = document.querySelector('main, header.hero, .seccion');
    if (destino && !document.querySelector('.salto-contenido')) {
      if (!destino.id) destino.id = 'contenido-principal';
      const salto = document.createElement('a');
      salto.className = 'salto-contenido';
      salto.href = '#' + destino.id;
      salto.textContent = 'Saltar al contenido principal';
      document.body.insertBefore(salto, document.body.firstChild);
    }

    const boton = document.querySelector('.btn-hamburguesa');
    const menu = document.querySelector('.menu');
    if (boton && menu && !boton.dataset.accesible) {
      boton.dataset.accesible = '1';
      boton.setAttribute('aria-controls', 'menu-principal');
      boton.setAttribute('aria-expanded', 'false');
      menu.id = menu.id || 'menu-principal';
      boton.addEventListener('click', () => {
        const abierto = menu.classList.toggle('abierto');
        boton.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      });
    }

    document.querySelectorAll('form').forEach((form) => {
      if (form.dataset.accesible) return;
      form.dataset.accesible = '1';
      form.querySelectorAll('input, select, textarea').forEach((campo) => {
        if (campo.type === 'hidden' || campo.type === 'submit' || campo.type === 'button') return;
        if (!campo.id) campo.id = 'campo-' + Math.random().toString(36).slice(2, 9);
        const label = campo.closest('label');
        if (!label && !campo.getAttribute('aria-label') && !campo.getAttribute('aria-labelledby')) {
          const etiqueta = form.querySelector('label[for="' + campo.id + '"]');
          if (!etiqueta) campo.setAttribute('aria-label', campo.name || campo.placeholder || 'Campo del formulario');
        }
      });
    });
  }

  function inyectarEnlaceAdmin() {
    const pie = document.querySelector('.footer-base');
    if (pie && !pie.querySelector('a[href="admin.html"]')) {
      const admin = document.createElement('a');
      admin.href = 'admin.html';
      admin.textContent = 'Administración';
      admin.style.marginLeft = '.8rem';
      admin.style.opacity = '.75';
      pie.appendChild(document.createTextNode(' · '));
      pie.appendChild(admin);
    }
  }

  function prepararEnlacesExternos() {
    document.querySelectorAll('a[target="_blank"]').forEach((a) => {
      if (!a.rel) a.rel = 'noopener noreferrer';
      if (!a.getAttribute('aria-label')) {
        const texto = (a.textContent || '').trim();
        if (texto) a.setAttribute('aria-label', texto + ' (se abre en una nueva pestaña)');
      }
    });
  }

  const IMAGENES_FONDO = [
    { src: 'img/Cultpr.jpg', alt: 'Paracas' },
    { src: 'img/Culttopa.jpg', alt: 'Topará' },
    { src: 'img/cultura-nazca.jpg', alt: 'Nazca' },
    { src: 'img/cultchin.jpg', alt: 'Chincha' },
    { src: 'img/incachin.jpg', alt: 'Inca' },
    { src: 'img/La_Centinela_(Sector_VIII).png', alt: 'La Centinela' },
    { src: 'img/tambo_de_mora.jpg', alt: 'Tambo de Mora' },
    { src: 'img/mirador-centinela.jpg', alt: 'Mirador El Centinela' },
    { src: 'img/ceramica-chincha.webp', alt: 'Cerámica Chincha' },
    { src: 'img/chongos.webp', alt: 'Chongos' },
    { src: 'img/jahuay.jpg', alt: 'Jahuay' },
    { src: 'img/chinchaycamac.png', alt: 'Chinchaycamac' },
    { src: 'img/qhapaq-nan.jpg', alt: 'Qhapaq Ñan' }
  ];

  function inyectarFondoCartas() {
    const zonas = document.querySelectorAll('.portada-ha, header.hero, .cabecera-experiencia');
    zonas.forEach((zona, indice) => {
      if (zona.querySelector('.fondo-cartas')) return;

      const esCabecera = zona.classList.contains('cabecera-experiencia');
      const esPortada = zona.classList.contains('portada-ha');
      const filas = esCabecera ? 3 : (esPortada ? 6 : 4);
      const fondo = document.createElement('div');
      fondo.className = 'fondo-cartas';
      fondo.setAttribute('aria-hidden', 'true');

      for (let f = 0; f < filas; f += 1) {
        const fila = document.createElement('div');
        fila.className = 'fondo-cartas-fila';
        fila.style.setProperty('--dur', (58 + f * 9) + 's');
        fila.style.setProperty('--sentido', f % 2 ? 'reverse' : 'normal');

        const pista = document.createElement('div');
        pista.className = 'fondo-cartas-pista';

        const total = IMAGENES_FONDO.length;
        const offset = (indice * 2 + f * 3) % total;
        const seleccion = [];
        for (let k = 0; k < 10; k += 1) {
          seleccion.push(IMAGENES_FONDO[(offset + k) % total]);
        }

        for (let g = 0; g < 2; g += 1) {
          const grupo = document.createElement('div');
          grupo.className = 'fondo-cartas-grupo';
          seleccion.forEach((item) => {
            const figura = document.createElement('figure');
            const imagen = document.createElement('img');
            imagen.src = item.src;
            imagen.alt = '';
            imagen.loading = 'lazy';
            imagen.decoding = 'async';
            const leyenda = document.createElement('figcaption');
            leyenda.textContent = item.alt;
            figura.appendChild(imagen);
            figura.appendChild(leyenda);
            grupo.appendChild(figura);
          });
          pista.appendChild(grupo);
        }

        fila.appendChild(pista);
        fondo.appendChild(fila);
      }

      if (zona.classList.contains('hero')) zona.classList.add('tiene-fondo-cartas');
      zona.insertBefore(fondo, zona.firstChild);
    });
  }

  const BASE_CONOCIMIENTO = [
    {
      claves: ['reino chincha', 'importancia', 'quienes fueron los chincha', 'señorio chincha', 'mercaderes'],
      respuesta: 'El proyecto presenta al reino Chincha (1200–1533 d.C.) como un señorío mercader y teocrático. Bajo el Chinchaycapac se organizaban 6.000 mercaderes, 10.000 pescadores y 12.000 agricultores. Su capital era La Centinela y su puerto, Tambo de Mora. Comerciaban con balsas entre Ecuador y Chile, con mullu/spondylus, cobre, sal y pescado seco.',
      enlaces: [['Sala Chincha', 'cultura-chincha.html'], ['Línea de tiempo', 'linea-tiempo.html']]
    },
    {
      claves: ['comercio', 'rutas', 'spondylus', 'mullu', 'balsas', 'mercado'],
      respuesta: 'Según la Sala Chincha, el comercio fue central: balsas con vela, pescado seco, calabazas y mullu/spondylus. Las rutas conectaban Ecuador con Chile y también la sierra y el Collao, con cobre, lana y llamas. El puerto del reino era Tambo de Mora.',
      enlaces: [['Sala Chincha', 'cultura-chincha.html'], ['Catálogo de piezas', 'coleccion.html']]
    },
    {
      claves: ['la centinela', 'capital', 'centinela'],
      respuesta: 'La Centinela, en Chincha Baja / Tambo de Mora, es la capital del reino Chincha según el proyecto. Está formada por conjuntos de pirámides de adobe y tapia y fue centro político, administrativo y de culto. En el mapa solo se coloca un marcador con coordenada verificada para este sitio.',
      enlaces: [['Sala Chincha', 'cultura-chincha.html'], ['Mapa arqueológico', 'mapa.html']]
    },
    {
      claves: ['tambo de mora', 'puerto'],
      respuesta: 'Tambo de Mora es presentado por el proyecto como el puerto del reino Chincha y como conjunto de pirámides vinculado a La Centinela. Desde allí se embarcaban pescado seco, maíz y productos de intercambio. No hay una coordenada exacta del conjunto arqueológico verificada en el proyecto, por eso el mapa no le coloca un marcador.',
      enlaces: [['Sala Chincha', 'cultura-chincha.html'], ['Mirador y visita', 'mirador.html']]
    },
    {
      claves: ['paracas', 'topara', 'topará', 'nazca', 'diferencias', 'diferencia'],
      respuesta: 'En el relato del museo: Paracas (800–100 a.C.) destaca por plataformas como Cerro del Gentil, textiles bordados y trepanaciones. Topará (200 a.C.–100 d.C.) nace en la quebrada entre Chincha y Pisco y actúa como puente, con cerámica Jahuay y Chongos. Nazca (100–700 d.C.) marca la frontera norte con geoglifos en Pampa de Ñoco y cerámica polícroma. Son procesos con períodos que pueden superponerse, no una secuencia perfectamente separada.',
      enlaces: [['Salas del valle', 'indice.html#salas'], ['Línea de tiempo', 'linea-tiempo.html']]
    },
    {
      claves: ['talleres', 'taller', 'ceramica', 'cerámica', 'actividades educativas', 'reserva'],
      respuesta: 'La página de talleres documenta el Taller de Cerámica Precolombina técnica Chincha en el Mirador El Centinela, con el Prof. Reyes Florez Vera. El costo habitual indicado es S/ 10 con materiales. La convocatoria de mayo de 2026 fue el domingo 17, de 3:00 a 5:00 p.m. No hay fechas futuras ni cupos confirmados en el sitio; la página es informativa y no recibe solicitudes.',
      enlaces: [['Talleres', 'talleres.html'], ['Mirador El Centinela', 'mirador.html']]
    },
    {
      claves: ['precio', 'costo', 'cuanto cuesta', 'cuánto cuesta', 'horario', 'cupo', 'cupos', 'fecha'],
      respuesta: 'No puedo confirmar precios, fechas ni cupos que no estén publicados. El proyecto solo indica un costo habitual de S/ 10 para el taller de cerámica y una convocatoria histórica de mayo de 2026. Para una fecha vigente, revisa el formulario de inscripción en la página de talleres. No mostraré una confirmación que el servidor no haya registrado.',
      enlaces: [['Talleres', 'talleres.html'], ['Contacto del Mirador', 'mirador.html']]
    },
    {
      claves: ['tienda', 'ludo', 'iman', 'imán', 'llavero', 'comprar', 'producto'],
      respuesta: 'La tienda del proyecto incluye el Ludo Chincha y líneas de imanes y llaveros con motivos como Huaca Centinela, Escudo Chincha, Frisos, Hatun Auca, Jaguar, Guerrero, Pez y Pelícano. La página es un catálogo informativo: no tiene carrito ni solicitudes. La disponibilidad y la entrega se coordinan en el Mirador El Centinela.',
      enlaces: [['Tienda cultural', 'tienda.html'], ['Apoyo y recompensas', 'donaciones.html#recompensas']]
    },
    {
      claves: ['cuento', 'maiti', 'jose maiti', 'josé maiti', 'huaca'],
      respuesta: 'El cuento “José Maiti y la huaca” enseña a cuidar el patrimonio: Maiti sueña, va al colegio, recibe la bendición, mira la huaca, entra a la cueva, encuentra un jarrón y un collar de mullu, y luego participa en limpiar y proteger. El PDF completo sigue disponible en la página del cuento.',
      enlaces: [['Cuento interactivo', 'cuento.html'], ['PDF original', 'pdf/JoseMaiti_Completo.pdf']]
    },
    {
      claves: ['mirador', 'centinela', 'escultura', 'señor de los mares', 'visitar'],
      respuesta: 'El Mirador Turístico El Centinela, Señor de los Mares, está en la Bajada de La Perla, Panamericana Sur Km 185, Chincha Baja. El proyecto documenta su construcción comunitaria, la escultura del Señor Chincha, paneles, talleres y la vista a La Centinela y Tambo de Mora.',
      enlaces: [['Historia del Mirador', 'mirador.html'], ['Mapa y sitios', 'mapa.html']]
    },
    {
      claves: ['mapa', 'sitio', 'sitios', 'huancor', 'donde queda', 'dónde queda', 'ubicacion', 'ubicación'],
      respuesta: 'El mapa incluye solo La Centinela con coordenada verificada. Huancor, Tambo de Mora, el Mirador, Cerro del Gentil, Jahuay y Pampa de Ñoco aparecen como fichas, pero sin marcador porque el proyecto no ofrece una coordenada exacta verificada. Así evitamos inventar ubicaciones. En cada ficha hay enlaces de indicaciones cuando corresponde.',
      enlaces: [['Mapa arqueológico', 'mapa.html'], ['Salas y sitios', 'indice.html#sitios']]
    },
    {
      claves: ['donacion', 'donación', 'donar', 'apoyar', 'conservacion', 'conservación', 'proyecto'],
      respuesta: 'La página Apoyar reúne la información de apoyo y las recompensas del proyecto. No hay proyectos de conservación ni formularios de solicitud en el sitio.',
      enlaces: [['Apoyar y recompensas', 'donaciones.html'], ['Recompensas', 'donaciones.html#recompensas']]
    },
    {
      claves: ['juego', 'quiz', 'preguntas', 'cuanto sabes', 'cuánto sabes', 'aprender'],
      respuesta: '“¿Cuánto sabes de Chincha?” es un cuestionario local con preguntas sobre las cinco culturas. Muestra el progreso, da retroalimentación después de responder y una explicación. El modo actual no guarda resultados en un servidor; cuando la API esté configurada, los intentos podrán registrarse.',
      enlaces: [['Jugar ahora', 'juego.html'], ['Salas del valle', 'indice.html#salas']]
    },
    {
      claves: ['opinion', 'opinión', 'comentario', 'libro de visitas', 'reseña'],
      respuesta: 'Puedes dejar una opinión en el libro de visitas. En modo local el formulario valida y avisa que el comentario no se publica hasta que el backend y la moderación estén configurados. Con la API activa, el comentario queda pendiente y solo se muestra si un administrador lo aprueba.',
      enlaces: [['Libro de visitas', 'libro-visitas.html']]
    },
    {
      claves: ['hola', 'buenos dias', 'buenas tardes', 'buenas noches', 'que puedes hacer', 'qué puedes hacer'],
      respuesta: 'Soy el asistente educativo del museo. Puedo orientarte sobre las culturas Paracas, Topará, Nazca, Chincha e Inca, La Centinela, Tambo de Mora, el Mirador, talleres, tienda, cuento, mapa y proyectos de conservación. Si una pregunta no está cubierta por el contenido del museo, te lo diré en lugar de inventar.',
      enlaces: [['Salas del valle', 'indice.html#salas'], ['Jugar', 'juego.html']]
    }
  ];

  function buscarLocal(texto) {
    const consulta = UI.normalizar(texto);
    if (!consulta.trim()) return null;
    let mejor = null;
    let puntaje = 0;
    BASE_CONOCIMIENTO.forEach((item) => {
      let actual = 0;
      item.claves.forEach((clave) => {
        const c = UI.normalizar(clave);
        if (consulta.includes(c)) actual += c.length;
      });
      if (actual > puntaje) {
        puntaje = actual;
        mejor = item;
      }
    });
    return mejor;
  }

  function prepararAsistente() {
    if (document.querySelector('.asistente-boton')) return;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'asistente-boton';
    boton.setAttribute('aria-expanded', 'false');
    boton.setAttribute('aria-controls', 'asistente-panel');
    boton.innerHTML = '<span aria-hidden="true">🏺</span> Pregunta al museo';

    const panel = document.createElement('section');
    panel.className = 'asistente-panel';
    panel.id = 'asistente-panel';
    panel.setAttribute('aria-label', 'Asistente educativo del museo');
    panel.innerHTML =
      '<div class="asistente-cabecera">' +
        '<div><strong>Asistente del museo</strong><small id="asistente-modo">Base local revisada</small></div>' +
        '<button type="button" class="asistente-cerrar" aria-label="Cerrar asistente">✕</button>' +
      '</div>' +
      '<div class="asistente-mensajes" id="asistente-mensajes" role="log" aria-live="polite"></div>' +
      '<div class="asistente-sugerencias" aria-label="Preguntas sugeridas">' +
        '<button type="button">¿Qué importancia tuvo el Reino Chincha?</button>' +
        '<button type="button">¿Qué puedo conocer sobre La Centinela?</button>' +
        '<button type="button">¿Qué actividades educativas ofrece el museo?</button>' +
      '</div>' +
      '<form class="asistente-form">' +
        '<label class="visualmente-oculto" for="asistente-texto">Escribe tu pregunta</label>' +
        '<input id="asistente-texto" type="text" maxlength="300" autocomplete="off" placeholder="Escribe tu pregunta…" required>' +
        '<button type="submit" aria-label="Enviar pregunta">➤</button>' +
      '</form>' +
      '<div class="asistente-aviso">Respuestas basadas en el contenido del museo. No inventa datos.</div>';

    document.body.appendChild(boton);
    document.body.appendChild(panel);

    const lista = panel.querySelector('#asistente-mensajes');
    const form = panel.querySelector('form');
    const input = panel.querySelector('#asistente-texto');
    const cerrar = panel.querySelector('.asistente-cerrar');
    const modo = panel.querySelector('#asistente-modo');
    let ocupado = false;

    if (window.MuseoAPI && window.MuseoAPI.tieneApi()) modo.textContent = 'Con API configurada';

    function abrir() {
      panel.classList.add('abierto');
      boton.setAttribute('aria-expanded', 'true');
      if (!lista.children.length) {
        agregarMensaje('asistente', 'Hola. Puedo ayudarte con la historia del valle, sus culturas, sitios, talleres y materiales del museo. ¿Qué te gustaría saber?', [['Salas', 'indice.html#salas'], ['Mapa', 'mapa.html']]);
      }
      setTimeout(() => input.focus(), 50);
    }

    function alternar() {
      if (panel.classList.contains('abierto')) {
        panel.classList.remove('abierto');
        boton.setAttribute('aria-expanded', 'false');
        boton.focus();
      } else {
        abrir();
      }
    }

    function agregarMensaje(tipo, texto, enlaces) {
      const el = document.createElement('div');
      el.className = 'mensaje ' + tipo;
      el.textContent = texto;
      if (enlaces && enlaces.length) {
        const p = document.createElement('p');
        p.style.margin = '.45rem 0 0';
        enlaces.forEach(([nombre, href], i) => {
          if (i) p.appendChild(document.createTextNode(' · '));
          const a = document.createElement('a');
          a.href = href;
          a.textContent = nombre;
          if (href.endsWith('.pdf')) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
          }
          p.appendChild(a);
        });
        el.appendChild(p);
      }
      lista.appendChild(el);
      lista.scrollTop = lista.scrollHeight;
    }

    async function responder(texto) {
      if (ocupado) return;
      ocupado = true;
      agregarMensaje('usuario', texto);
      const espera = document.createElement('div');
      espera.className = 'mensaje asistente';
      espera.innerHTML = '<span class="cargando" aria-hidden="true"></span> Consultando el contenido del museo…';
      lista.appendChild(espera);
      lista.scrollTop = lista.scrollHeight;

      if (window.MuseoAPI && window.MuseoAPI.tieneApi()) {
        try {
          const datos = await window.MuseoAPI.pedir('/asistente', { method: 'POST', body: { pregunta: texto } });
          espera.remove();
          if (datos && datos.respuesta) {
            const enlaces = Array.isArray(datos.enlaces) ? datos.enlaces : [];
            agregarMensaje('asistente', datos.respuesta, enlaces);
            if (datos.modo === 'local') agregarMensaje('asistente', 'El servidor respondió con la base local del museo (sin proveedor de IA configurado).');
          } else {
            agregarMensaje('asistente', 'El servidor no devolvió una respuesta utilizable. Intenta de nuevo o consulta las secciones del museo.');
          }
        } catch (error) {
          espera.remove();
          const local = buscarLocal(texto);
          agregarMensaje('asistente', 'No se pudo conectar con la API del museo. Te respondo con la base local revisada, sin simular una conexión.');
          if (local) agregarMensaje('asistente', local.respuesta, local.enlaces);
          else agregarMensaje('asistente', 'No tengo información suficiente sobre esa pregunta. Puedes revisar las salas del museo.', [['Salas', 'indice.html#salas']]);
        }
      } else {
        setTimeout(() => {
          espera.remove();
          const local = buscarLocal(texto);
          if (local) agregarMensaje('asistente', local.respuesta, local.enlaces);
          else agregarMensaje('asistente', 'No tengo información suficiente sobre esa pregunta en el contenido revisado del museo. No voy a inventar datos. Puedes revisar las salas, el mapa y los talleres.', [['Salas', 'indice.html#salas'], ['Mapa', 'mapa.html'], ['Talleres', 'talleres.html']]);
        }, 450);
      }

      setTimeout(() => { ocupado = false; }, 600);
    }

    boton.addEventListener('click', alternar);
    cerrar.addEventListener('click', () => {
      panel.classList.remove('abierto');
      boton.setAttribute('aria-expanded', 'false');
      boton.focus();
    });
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        panel.classList.remove('abierto');
        boton.setAttribute('aria-expanded', 'false');
        boton.focus();
      }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const texto = input.value.trim();
      if (!texto) return;
      input.value = '';
      responder(texto);
    });
    panel.querySelectorAll('.asistente-sugerencias button').forEach((b) => {
      b.addEventListener('click', () => responder(b.textContent));
    });
  }
})();
