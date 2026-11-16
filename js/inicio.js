/* Inicio interactivo: carrusel de portada, filtros de salas y visor de láminas. */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    iniciarCarrusel();
    iniciarSalas();
    iniciarVisor();
  });

  function iniciarCarrusel() {
    const carrusel = document.querySelector('[data-carrusel]');
    if (!carrusel) return;

    const pista = carrusel.querySelector('.carrusel-pista');
    const slides = pista ? Array.from(pista.children) : [];
    const indicadores = Array.from(carrusel.querySelectorAll('.carrusel-indicadores button'));
    if (!pista || slides.length < 2) return;

    let actual = 0;
    let temporizador = null;
    const intervalo = 7000;

    function ir(indice) {
      actual = (indice + slides.length) % slides.length;
      pista.style.transform = 'translateX(-' + actual * 100 + '%)';
      indicadores.forEach((boton, i) => {
        const activo = i === actual;
        boton.classList.toggle('activo', activo);
        boton.setAttribute('aria-current', activo ? 'true' : 'false');
      });
    }

    function detener() {
      if (temporizador) {
        clearInterval(temporizador);
        temporizador = null;
      }
    }

    function reproducir() {
      detener();
      temporizador = setInterval(() => ir(actual + 1), intervalo);
    }

    indicadores.forEach((boton, i) => {
      boton.addEventListener('click', () => {
        ir(i);
        reproducir();
      });
    });

    const prev = carrusel.querySelector('.carrusel-flecha--prev');
    const next = carrusel.querySelector('.carrusel-flecha--next');
    if (prev) prev.addEventListener('click', () => { ir(actual - 1); reproducir(); });
    if (next) next.addEventListener('click', () => { ir(actual + 1); reproducir(); });

    carrusel.addEventListener('mouseenter', detener);
    carrusel.addEventListener('mouseleave', reproducir);
    carrusel.addEventListener('focusin', detener);
    carrusel.addEventListener('focusout', (evento) => {
      if (!carrusel.contains(evento.relatedTarget)) reproducir();
    });

    carrusel.addEventListener('keydown', (evento) => {
      if (evento.key === 'ArrowLeft') {
        ir(actual - 1);
        reproducir();
      } else if (evento.key === 'ArrowRight') {
        ir(actual + 1);
        reproducir();
      }
    });

    ir(0);
    reproducir();
  }

  function normalizar(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function iniciarSalas() {
    const panel = document.querySelector('.panel-salas');
    if (!panel) return;

    const botones = Array.from(panel.querySelectorAll('.filtro-sala'));
    const cartas = Array.from(panel.querySelectorAll('.carta-sala'));
    const buscador = panel.querySelector('#buscador-salas');
    const resumen = panel.querySelector('#resumen-salas');
    const vacio = panel.querySelector('#salas-vacio');
    let cultura = 'todas';

    function aplicar() {
      const consulta = normalizar(buscador ? buscador.value.trim() : '');
      let visibles = 0;

      cartas.forEach((carta) => {
        const culturas = (carta.dataset.cultura || '').split(/\s+/);
        const coincideCultura = cultura === 'todas' || culturas.indexOf(cultura) !== -1;
        const texto = normalizar((carta.dataset.buscar || '') + ' ' + carta.textContent);
        const coincideTexto = !consulta || texto.indexOf(consulta) !== -1;
        const mostrar = coincideCultura && coincideTexto;
        carta.hidden = !mostrar;
        if (mostrar) visibles += 1;
      });

      if (resumen) {
        resumen.textContent = visibles === 1
          ? '1 contenido disponible'
          : visibles + ' contenidos disponibles';
      }
      if (vacio) vacio.hidden = visibles !== 0;
    }

    botones.forEach((boton) => {
      boton.addEventListener('click', () => {
        cultura = boton.dataset.filtro || 'todas';
        botones.forEach((b) => {
          const activo = b === boton;
          b.classList.toggle('activo', activo);
          b.setAttribute('aria-pressed', activo ? 'true' : 'false');
        });
        aplicar();
      });
    });

    if (buscador) buscador.addEventListener('input', aplicar);
    aplicar();
  }

  function iniciarVisor() {
    const visor = document.querySelector('[data-visor]');
    if (!visor) return;

    const imagen = visor.querySelector('#visor-imagen');
    const titulo = visor.querySelector('#visor-titulo');
    const numero = visor.querySelector('#visor-num');
    const descripcion = visor.querySelector('#visor-desc');
    const miniaturas = Array.from(visor.querySelectorAll('.visor-miniaturas button'));
    if (!imagen || !miniaturas.length) return;

    miniaturas.forEach((boton) => {
      boton.addEventListener('click', () => {
        imagen.src = boton.dataset.imagen || imagen.src;
        imagen.alt = boton.dataset.alt || '';
        if (titulo) titulo.textContent = boton.dataset.titulo || '';
        if (numero) numero.textContent = boton.dataset.num || '';
        if (descripcion) descripcion.textContent = boton.dataset.desc || '';

        miniaturas.forEach((b) => {
          const activo = b === boton;
          b.classList.toggle('activo', activo);
          b.setAttribute('aria-pressed', activo ? 'true' : 'false');
        });
      });

      boton.addEventListener('mouseenter', () => {
        if (!boton.dataset.imagen) return;
        const precarga = new Image();
        precarga.src = boton.dataset.imagen;
      });
    });
  }
})();
