(function () {
  'use strict';

  const API = window.MuseoAPI;
  const UI = window.MuseoUI;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const esc = UI.escapar;

  const cargando = $('#admin-cargando');
  const local = $('#admin-local');
  const login = $('#admin-login');
  const panel = $('#admin-panel');
  const formLogin = $('#form-login');
  const respuestaLogin = $('#login-respuesta');
  const vista = $('#admin-vista');
  const resumen = $('#admin-resumen');
  const usuarioEl = $('#admin-usuario');

  let usuarioActual = null;
  let seccion = 'opiniones';

  function mostrarSolo(bloque) {
    [cargando, local, login, panel].forEach((el) => { if (el) el.hidden = el !== bloque; });
  }

  function aviso(tipo, html) {
    if (!respuestaLogin) return;
    respuestaLogin.innerHTML = '<div class="aviso ' + esc(tipo) + '" role="status"><div>' + html + '</div></div>';
  }

  if (!API || !UI || !cargando) return;

  if (!API.tieneApi()) {
    mostrarSolo(local);
    return;
  }

  async function comprobarSesion() {
    try {
      const datos = await API.pedir('/admin/sesion');
      if (datos && datos.usuario) {
        usuarioActual = datos.usuario;
        abrirPanel();
      } else {
        mostrarSolo(login);
      }
    } catch (error) {
      if (error.estado === 401 || error.estado === 403) {
        mostrarSolo(login);
      } else {
        mostrarSolo(login);
        aviso('error', '<strong>No se pudo comprobar la sesión.</strong> ' + esc(error.message));
      }
    }
  }

  function abrirPanel() {
    mostrarSolo(panel);
    if (usuarioEl) usuarioEl.textContent = (usuarioActual.nombre || usuarioActual.email || 'Equipo') + ' · Sesión protegida';
    cargarResumen();
    cargarSeccion(seccion);
  }

  formLogin?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(formLogin).entries());
    if (!datos.email || !datos.password) {
      aviso('error', '<strong>Faltan datos.</strong> Escribe tu correo y contraseña.');
      return;
    }
    const boton = formLogin.querySelector('[type="submit"]');
    if (boton) { boton.disabled = true; boton.textContent = 'Comprobando…'; }
    try {
      const resp = await API.pedir('/admin/login', { method: 'POST', body: { email: datos.email, password: datos.password } });
      usuarioActual = (resp && resp.usuario) || { email: datos.email };
      formLogin.reset();
      respuestaLogin.innerHTML = '';
      abrirPanel();
    } catch (error) {
      aviso('error', '<strong>No se pudo iniciar sesión.</strong> ' + esc(error.message));
    } finally {
      if (boton) { boton.disabled = false; boton.textContent = 'Iniciar sesión'; }
    }
  });

  $('#admin-salir')?.addEventListener('click', async () => {
    try { await API.pedir('/admin/logout', { method: 'POST' }); } catch (error) {}
    usuarioActual = null;
    mostrarSolo(login);
  });

  async function cargarResumen() {
    if (!resumen) return;
    resumen.innerHTML = '<p class="fuente"><span class="cargando" aria-hidden="true"></span>Cargando resumen…</p>';
    try {
      const datos = await API.pedir('/admin/resumen');
      const p = (datos && (datos.pendientes || datos)) || {};
      resumen.innerHTML =
        tarjetaResumen('Opiniones pendientes', p.opiniones) +
        tarjetaResumen('Reservas pendientes', p.reservas) +
        tarjetaResumen('Pedidos pendientes', p.pedidos) +
        tarjetaResumen('Colaboraciones nuevas', p.colaboraciones);
    } catch (error) {
      resumen.innerHTML = '<div class="aviso error" role="status">No se pudo cargar el resumen. ' + esc(error.message) + '</div>';
    }
  }

  function tarjetaResumen(titulo, valor) {
    return '<article class="admin-stat"><strong>' + (Number.isFinite(Number(valor)) ? Number(valor) : '—') + '</strong><span>' + esc(titulo) + '</span></article>';
  }

  $$('.admin-tabs [data-vista]').forEach((b) => b.addEventListener('click', () => {
    seccion = b.dataset.vista;
    $$('.admin-tabs [data-vista]').forEach((x) => x.setAttribute('aria-selected', x === b ? 'true' : 'false'));
    cargarSeccion(seccion);
  }));

  const configuracion = {
    opiniones: {
      titulo: 'Opiniones del libro de visitas',
      ruta: '/admin/opiniones?estado=',
      vacio: 'No hay opiniones pendientes.',
      campos: [
        ['nombre', 'Nombre'], ['email', 'Correo (privado)'], ['valoracion', 'Valoración'],
        ['comentario', 'Comentario'], ['creadaEn', 'Recibida', true], ['estado', 'Estado']
      ],
      acciones: [['aprobada', 'Aprobar', 'btn-oro'], ['rechazada', 'Rechazar', 'btn-piedra']]
    },
    reservas: {
      titulo: 'Solicitudes de talleres',
      ruta: '/admin/reservas',
      vacio: 'No hay reservas registradas.',
      campos: [
        ['codigo', 'Código'], ['nombre', 'Nombre'], ['email', 'Correo'], ['telefono', 'Teléfono'],
        ['taller', 'Taller'], ['cantidad', 'Personas'], ['notas', 'Notas'], ['creadaEn', 'Recibida', true], ['estado', 'Estado']
      ],
      acciones: [['confirmada', 'Confirmar', 'btn-oro'], ['cancelada', 'Cancelar', 'btn-piedra']]
    },
    pedidos: {
      titulo: 'Solicitudes de pedidos',
      ruta: '/admin/pedidos',
      vacio: 'No hay pedidos registrados.',
      campos: [
        ['codigo', 'Código'], ['nombre', 'Nombre'], ['email', 'Correo'], ['telefono', 'Teléfono'],
        ['items', 'Productos', true], ['notas', 'Notas'], ['creadoEn', 'Recibido', true], ['estado', 'Estado']
      ],
      acciones: [['confirmado', 'Confirmar', 'btn-oro'], ['cancelado', 'Cancelar', 'btn-piedra']]
    },
    colaboraciones: {
      titulo: 'Interés en proyectos de conservación',
      ruta: '/admin/colaboraciones',
      vacio: 'No hay mensajes de colaboración.',
      campos: [
        ['nombre', 'Nombre'], ['email', 'Correo'], ['proyecto', 'Proyecto'],
        ['mensaje', 'Mensaje'], ['creadaEn', 'Recibido', true], ['estado', 'Estado']
      ],
      acciones: [['atendida', 'Marcar atendida', 'btn-oro']]
    }
  };

  async function cargarSeccion(nombre) {
    if (!vista) return;
    const cfg = configuracion[nombre];
    if (!cfg) return;
    vista.innerHTML = '<p><span class="cargando" aria-hidden="true"></span>Cargando ' + esc(cfg.titulo.toLowerCase()) + '…</p>';
    try {
      const datos = await API.pedir(cfg.ruta);
      const items = (datos && datos.items) || [];
      if (!items.length) {
        vista.innerHTML = '<h2>' + esc(cfg.titulo) + '</h2><div class="estado-vacio"><strong>Sin registros</strong>' + esc(cfg.vacio) + '</div>';
        return;
      }
      vista.innerHTML = '<h2>' + esc(cfg.titulo) + '</h2><div class="admin-lista">' + items.map((item) => fila(item, cfg)).join('') + '</div>';
      $$('[data-accion]', vista).forEach((b) => b.addEventListener('click', () => cambiarEstado(nombre, b.dataset.id, b.dataset.accion, b)));
    } catch (error) {
      vista.innerHTML = '<h2>' + esc(cfg.titulo) + '</h2><div class="aviso error" role="status">No se pudo cargar. ' + esc(error.message) + '</div>';
    }
  }

  function fila(item, cfg) {
    const campos = cfg.campos.map(([clave, etiqueta, esFecha]) => {
      let valor = item[clave];
      if (valor == null || valor === '') return '';
      if (esFecha) valor = UI.fechaLegible(valor);
      if (clave === 'items' && Array.isArray(valor)) {
        valor = valor.map((i) => (i.producto ? i.producto.nombre : i.nombre || i.productoSlug || 'Producto') + ' × ' + (i.cantidad || 1)).join(', ');
      }
      if (clave === 'taller' && valor && typeof valor === 'object') valor = valor.nombre;
      if (clave === 'proyecto' && valor && typeof valor === 'object') valor = valor.nombre;
      if (Array.isArray(valor)) valor = valor.join(', ');
      if (typeof valor === 'object') valor = JSON.stringify(valor);
      return '<dt>' + esc(etiqueta) + '</dt><dd>' + esc(valor) + '</dd>';
    }).join('');
    const estado = item.estado ? '<span class="tipo-etiqueta">' + esc(item.estado) + '</span>' : '';
    const acciones = cfg.acciones.map(([accion, texto, clase]) =>
      '<button type="button" class="btn ' + clase + '" data-accion="' + esc(accion) + '" data-id="' + esc(item.id) + '">' + esc(texto) + '</button>'
    ).join('');
    return '<article class="admin-item">' + estado + '<dl class="ficha-datos">' + campos + '</dl><div class="acciones">' + acciones + '</div></article>';
  }

  async function cambiarEstado(nombre, id, accion, boton) {
    if (!id || !accion) return;
    const cfg = configuracion[nombre];
    if (!cfg) return;
    if (boton) boton.disabled = true;
    try {
      await API.pedir(cfg.ruta.split('?')[0] + '/' + encodeURIComponent(id), { method: 'PATCH', body: { estado: accion } });
      UI.toast('Estado actualizado a ' + accion + '.', 'ok');
      cargarResumen();
      cargarSeccion(seccion);
    } catch (error) {
      UI.toast('No se pudo actualizar: ' + error.message, 'error');
      if (boton) boton.disabled = false;
    }
  }

  comprobarSesion();
})();
