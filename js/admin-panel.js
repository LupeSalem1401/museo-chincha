/* Panel de administración del museo.
   - Acceso solo para el correo administrador (MuseoAuth).
   - Crea/elimina talleres y premios de donación.
   - Revisa inscripciones y donaciones recibidas (dirección de entrega). */
(function () {
  'use strict';

  const auth = window.MuseoAuth;
  const sb = window.MuseoSupabase;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function esc(valor) {
    if (window.MuseoUI && typeof window.MuseoUI.escapar === 'function') {
      return window.MuseoUI.escapar(valor);
    }
    return String(valor == null ? '' : valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function fecha(valor) {
    if (!valor) return '—';
    const f = new Date(valor);
    if (Number.isNaN(f.getTime())) return String(valor);
    return f.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function dinero(valor) {
    if (valor == null || valor === '') return '—';
    return 'S/ ' + Number(valor).toFixed(2);
  }

  function datoEnMensaje(mensaje, etiqueta) {
    const texto = String(mensaje || '');
    const encontrado = texto.match(new RegExp(etiqueta + '\\s*:\\s*([^·]+)', 'i'));
    return encontrado ? encontrado[1].trim() : '';
  }

  function edadEnMensaje(mensaje) {
    const encontrado = String(mensaje || '').match(/Edad\s*:\s*(\d{1,3})/i);
    return encontrado ? encontrado[1] : '';
  }

  function hoyISO() {
    const fecha = new Date();
    return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
  }

  function tallerVencido(fecha) {
    if (!fecha) return false;
    return String(fecha).slice(0, 10) < hoyISO();
  }

  function imagenDonacion(donacion) {
    if (donacion.premio_imagen) return donacion.premio_imagen;
    const enMensaje = datoEnMensaje(donacion.mensaje, 'Imagen premio');
    if (enMensaje) return enMensaje;
    const nivel = nivelesCache.find((n) => {
      const valor = (n.nivel || '') + ' — ' + (n.recompensa || '');
      return donacion.nivel_recompensa === n.nivel ||
        donacion.nivel_recompensa === n.recompensa ||
        donacion.nivel_recompensa === valor;
    });
    return nivel && nivel.imagen ? nivel.imagen : '';
  }

  let nivelesCache = [];

  const cargando = $('#admin-cargando');
  const denegado = $('#admin-denegado');
  const panel = $('#admin-panel');
  const avisoEl = $('#admin-aviso');

  function mostrarSolo(bloque) {
    [cargando, denegado, panel].forEach((el) => { if (el) el.hidden = el !== bloque; });
  }

  function aviso(tipo, html) {
    if (!avisoEl) return;
    avisoEl.innerHTML = '<div class="aviso ' + esc(tipo) + '" role="status"><div>' + html + '</div></div>';
    avisoEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function iniciar() {
    if (!auth) return;
    const usuario = auth.getUser();
    if (!usuario || !auth.isAdmin(usuario)) {
      mostrarSolo(denegado);
      return;
    }
    mostrarSolo(panel);

    const usuarioEl = $('#admin-usuario');
    if (usuarioEl) usuarioEl.textContent = (usuario.nombre || 'Equipo') + ' · ' + usuario.email;

    const salir = $('#admin-salir');
    if (salir) {
      salir.addEventListener('click', () => {
        auth.logout();
        location.href = 'indice.html';
      });
    }

    if (!sb) {
      aviso('error', 'No se cargó el módulo de Supabase. Revisa la conexión y recarga la página.');
      return;
    }

    enlazarTabs();
    enlazarFormularios();
    cargarTalleres();
    cargarNiveles();
    cargarInscripciones();
    cargarDonaciones();
  }

  function enlazarTabs() {
    const botones = $$('.admin-tabs [data-vista]');
    botones.forEach((boton) => {
      boton.addEventListener('click', () => {
        const vista = boton.dataset.vista;
        botones.forEach((b) => b.setAttribute('aria-selected', b === boton ? 'true' : 'false'));
        $$('.admin-vista').forEach((seccion) => { seccion.hidden = seccion.id !== 'vista-' + vista; });
        if (vista === 'talleres') cargarTalleres();
        if (vista === 'donaciones') cargarNiveles();
        if (vista === 'inscripciones') cargarInscripciones();
        if (vista === 'donaciones-recibidas') cargarDonaciones();
        if (vista === 'usuarios') cargarUsuarios();
      });
    });
  }

  function enlazarFormularios() {
    const formTaller = $('#form-taller');
    if (formTaller) {
      const fechaTaller = formTaller.querySelector('[name="fecha"]');
      if (fechaTaller) fechaTaller.min = hoyISO();
      formTaller.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datos = {
          nombre: (formTaller.querySelector('[name="nombre"]') || {}).value || '',
          descripcion: (formTaller.querySelector('[name="descripcion"]') || {}).value || '',
          fecha: (formTaller.querySelector('[name="fecha"]') || {}).value || '',
          horario: (formTaller.querySelector('[name="horario"]') || {}).value || '',
          lugar: (formTaller.querySelector('[name="lugar"]') || {}).value || '',
          precio: (formTaller.querySelector('[name="precio"]') || {}).value || '',
          cupos: (formTaller.querySelector('[name="cupos"]') || {}).value || '',
          activo: Boolean((formTaller.querySelector('[name="activo"]') || {}).checked)
        };
        if (!datos.nombre.trim()) {
          aviso('error', 'Escribe el nombre del taller.');
          return;
        }
        if (datos.fecha && tallerVencido(datos.fecha)) {
          aviso('error', 'La fecha del taller ya pasó. Elige una fecha de hoy en adelante.');
          return;
        }
        const boton = formTaller.querySelector('[type="submit"]');
        if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = 'Guardando…'; }
        try {
          await sb.crearTaller(datos);
          aviso('ok', 'Taller creado. Ya aparece en la página pública de talleres.');
          formTaller.reset();
          const activo = formTaller.querySelector('[name="activo"]');
          if (activo) activo.checked = true;
          cargarTalleres();
        } catch (error) {
          aviso('error', 'No se pudo guardar el taller: ' + esc(error.message));
        } finally {
          if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Guardar taller'; }
        }
      });
    }

    const formNivel = $('#form-nivel');
    if (formNivel) {
      const nivelImagen = formNivel.querySelector('[name="imagen"]');
      const nivelPreview = $('#nivel-imagen-preview');
      const nivelPreviewImg = nivelPreview ? nivelPreview.querySelector('img') : null;
      const actualizarPreviewNivel = () => {
        if (!nivelPreview || !nivelPreviewImg) return;
        const url = nivelImagen ? nivelImagen.value.trim() : '';
        nivelPreview.hidden = !url;
        if (url) nivelPreviewImg.src = url;
      };
      if (nivelImagen) nivelImagen.addEventListener('input', actualizarPreviewNivel);
      actualizarPreviewNivel();

      formNivel.addEventListener('submit', async (e) => {
        e.preventDefault();
        const datos = {
          nivel: (formNivel.querySelector('[name="nivel"]') || {}).value || '',
          monto_minimo: (formNivel.querySelector('[name="monto_minimo"]') || {}).value || '',
          recompensa: (formNivel.querySelector('[name="recompensa"]') || {}).value || '',
          imagen: (formNivel.querySelector('[name="imagen"]') || {}).value || '',
          descripcion: (formNivel.querySelector('[name="descripcion"]') || {}).value || '',
          orden: (formNivel.querySelector('[name="orden"]') || {}).value || '',
          activo: Boolean((formNivel.querySelector('[name="activo"]') || {}).checked)
        };
        if (!datos.nivel.trim() || !datos.recompensa.trim()) {
          aviso('error', 'Completa el nombre del nivel y la recompensa.');
          return;
        }
        const boton = formNivel.querySelector('[type="submit"]');
        if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = 'Guardando…'; }
        try {
          await sb.crearNivelDonacion(datos);
          aviso('ok', 'Premio de donación creado. Ya aparece en el formulario de donaciones.');
          formNivel.reset();
          const activo = formNivel.querySelector('[name="activo"]');
          if (activo) activo.checked = true;
          actualizarPreviewNivel();
          cargarNiveles();
        } catch (error) {
          aviso('error', 'No se pudo guardar el premio: ' + esc(error.message));
        } finally {
          if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Guardar nivel'; }
        }
      });
    }
  }

  async function cargarTalleres() {
    const tbody = $('#tabla-talleres');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="vacio">Cargando…</td></tr>';
    try {
      let items = await sb.listarTalleres(false);
      const vencidos = items.filter((t) => tallerVencido(t.fecha));
      if (vencidos.length) {
        await Promise.all(vencidos.map(async (t) => {
          try { await sb.eliminarTaller(t.id); } catch (error) { /* se reintenta luego */ }
        }));
        items = await sb.listarTalleres(false);
      }
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="vacio">No hay talleres vigentes. Crea el primero.</td></tr>';
        return;
      }
      let inscripciones = [];
      try { inscripciones = await sb.listarInscripciones(); } catch (error) { /* sin conteo */ }
      const porTaller = {};
      inscripciones.forEach((i) => {
        if (!i.taller_id) return;
        const clave = String(i.taller_id);
        if (!porTaller[clave]) porTaller[clave] = { registrados: 0, pendientes: 0 };
        const personas = Number(i.cantidad) || 1;
        if (i.estado === 'confirmado') porTaller[clave].registrados += personas;
        else if (i.estado !== 'cancelado') porTaller[clave].pendientes += personas;
      });
      tbody.innerHTML = items.map((t) => {
        const meta = [fecha(t.fecha), t.horario, t.lugar].filter(Boolean).join(' · ');
        const conteo = porTaller[String(t.id)] || { registrados: 0, pendientes: 0 };
        return '<tr>' +
          '<td><strong>' + esc(t.nombre) + '</strong><br><small>' + esc(t.descripcion || '') + '</small></td>' +
          '<td>' + esc(meta) + '</td>' +
          '<td>' + dinero(t.precio) + '</td>' +
          '<td>' + (t.cupos != null ? esc(t.cupos) : '—') + '</td>' +
          '<td>' + esc(conteo.registrados + ' registrado(s) · ' + conteo.pendientes + ' por registrar') + '</td>' +
          '<td>' + (t.activo ? 'Publicado' : 'Oculto') + '</td>' +
          '<td><button type="button" class="btn-mini" data-eliminar-taller="' + esc(t.id) + '">Eliminar</button></td>' +
          '</tr>';
      }).join('');
      $$('[data-eliminar-taller]', tbody).forEach((b) => {
        b.addEventListener('click', () => eliminarTaller(b.getAttribute('data-eliminar-taller'), b));
      });
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="7" class="vacio">' + esc(error.message) + '</td></tr>';
    }
  }

  async function cargarNiveles() {
    const tbody = $('#tabla-niveles');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" class="vacio">Cargando…</td></tr>';
    try {
      const items = await sb.listarNivelesDonacion(false);
      nivelesCache = items;
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="vacio">No hay premios. Crea el primero.</td></tr>';
        return;
      }
      tbody.innerHTML = items.map((n) => {
        const miniatura = n.imagen
          ? '<img class="admin-thumb" src="' + esc(n.imagen) + '" alt="" loading="lazy">'
          : '';
        return '<tr>' +
          '<td><div class="admin-celda-media">' + miniatura + '<div><strong>' + esc(n.nivel) + '</strong><br><small>' + esc(n.descripcion || '') + '</small></div></div></td>' +
          '<td>' + dinero(n.monto_minimo) + '</td>' +
          '<td>' + esc(n.recompensa) + '</td>' +
          '<td>' + esc(n.orden) + '</td>' +
          '<td>' + (n.activo ? 'Publicado' : 'Oculto') + '</td>' +
          '<td><button type="button" class="btn-mini" data-eliminar-nivel="' + esc(n.id) + '">Eliminar</button></td>' +
        '</tr>';
      }).join('');
      $$('[data-eliminar-nivel]', tbody).forEach((b) => {
        b.addEventListener('click', () => eliminarNivel(b.getAttribute('data-eliminar-nivel'), b));
      });
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="6" class="vacio">' + esc(error.message) + '</td></tr>';
    }
  }

  function actualizarResumenInscripciones(items) {
    const resumen = $('#resumen-inscripciones');
    if (!resumen) return;
    const sumar = (lista) => lista.reduce((total, i) => total + (Number(i.cantidad) || 1), 0);
    const registrados = sumar(items.filter((i) => i.estado === 'confirmado'));
    const porRegistrar = sumar(items.filter((i) => i.estado !== 'confirmado' && i.estado !== 'cancelado'));
    const cancelados = sumar(items.filter((i) => i.estado === 'cancelado'));
    resumen.innerHTML = '<strong>Personas registradas:</strong> ' + registrados +
      ' · <strong>Por registrar:</strong> ' + porRegistrar +
      ' · <strong>Canceladas:</strong> ' + cancelados;
  }

  async function cargarInscripciones() {
    const tbody = $('#tabla-inscripciones');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="vacio">Cargando…</td></tr>';
    try {
      const items = await sb.listarInscripciones();
      actualizarResumenInscripciones(items);
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="vacio">Aún no hay inscripciones.</td></tr>';
        return;
      }
      tbody.innerHTML = items.map((i) => {
        const codigoYape = i.codigo_yape || datoEnMensaje(i.mensaje, 'Código Yape');
        const edad = i.edad != null ? i.edad : edadEnMensaje(i.mensaje);
        const contacto = [i.telefono, edad !== '' ? 'Edad: ' + edad : '', codigoYape ? 'Código Yape: ' + codigoYape : '']
          .filter(Boolean).join(' · ');
        const mensaje = i.mensaje ? '<br><small>' + esc(i.mensaje) + '</small>' : '';
        const estado = String(i.estado || 'nuevo');
        const motivo = i.motivo_cancelacion ? String(i.motivo_cancelacion) : '';
        const msgAdmin = i.mensaje_admin ? String(i.mensaje_admin) : '';
        const estadoHtml = '<span class="tipo-etiqueta">' + esc(estado) + '</span>' +
          (estado === 'cancelado' && motivo ? '<br><small><strong>Motivo:</strong> ' + esc(motivo) + '</small>' : '') +
          (msgAdmin ? '<br><small><strong>Msg admin:</strong> ' + esc(msgAdmin) + '</small>' : '');
        const acciones = [];
        if (estado !== 'confirmado') {
          acciones.push('<button type="button" class="btn-mini" data-estado-inscripcion="confirmado" data-id="' + esc(i.id) + '">' + (estado === 'cancelado' ? 'Reactivar' : 'Confirmar') + '</button>');
        }
        if (estado !== 'cancelado') {
          acciones.push('<button type="button" class="btn-mini" data-estado-inscripcion="cancelado" data-id="' + esc(i.id) + '">Cancelar</button>');
        }
        acciones.push('<button type="button" class="btn-mini" data-eliminar-inscripcion="' + esc(i.id) + '">Eliminar</button>');
        return '<tr>' +
          '<td>' + esc(i.codigo) + '<br><small>' + esc(fecha(i.creado_en)) + '</small></td>' +
          '<td><strong>' + esc(i.nombre) + '</strong><br><small>' + esc(i.email) + '</small></td>' +
          '<td>' + esc(i.taller_nombre) + '</td>' +
          '<td>' + esc(i.cantidad) + '</td>' +
          '<td>' + (contacto ? esc(contacto) : '—') + mensaje + '</td>' +
          '<td>' + estadoHtml + '</td>' +
          '<td>' + acciones.join(' ') + '</td>' +
        '</tr>';
      }).join('');
      $$('[data-estado-inscripcion]', tbody).forEach((b) => {
        b.addEventListener('click', () => cambiarEstadoInscripcion(b.getAttribute('data-id'), b.getAttribute('data-estado-inscripcion'), b));
      });
      $$('[data-eliminar-inscripcion]', tbody).forEach((b) => {
        b.addEventListener('click', () => eliminarInscripcion(b.getAttribute('data-eliminar-inscripcion'), b));
      });
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="7" class="vacio">' + esc(error.message) + '</td></tr>';
    }
  }

  async function cargarDonaciones() {
    const tbody = $('#tabla-donaciones');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="vacio">Cargando…</td></tr>';
    try {
      if (!nivelesCache.length) {
        try { nivelesCache = await sb.listarNivelesDonacion(false); } catch (error) { /* sin caché de premios */ }
      }
      const items = await sb.listarDonaciones();
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="vacio">Aún no hay donaciones registradas.</td></tr>';
        return;
      }
      tbody.innerHTML = items.map((d) => {
        const imagen = imagenDonacion(d);
        const miniatura = imagen
          ? '<img class="admin-thumb" src="' + esc(imagen) + '" alt="" loading="lazy">'
          : '<span class="admin-thumb-vacio" aria-hidden="true">🎁</span>';
        const direccion = d.direccion_entrega || datoEnMensaje(d.mensaje, 'Entrega');
        const codigoYape = d.codigo_yape || datoEnMensaje(d.mensaje, 'Código Yape');
        const edad = d.edad != null ? d.edad : edadEnMensaje(d.mensaje);
        const contacto = [d.email, d.telefono, edad !== '' ? 'Edad: ' + edad : '', codigoYape ? 'Código Yape: ' + codigoYape : '']
          .filter(Boolean).join(' · ');
        return '<tr>' +
          '<td>' + esc(d.codigo) + '<br><small>' + esc(fecha(d.creado_en)) + '</small></td>' +
          '<td><strong>' + esc(d.nombre) + '</strong><br><small>' + esc(contacto) + '</small></td>' +
          '<td>' + dinero(d.monto) + '</td>' +
          '<td><div class="admin-celda-media">' + miniatura + '<span>' + esc(d.nivel_recompensa) + '</span></div></td>' +
          '<td>' + (direccion ? esc(direccion) : '—') + '</td>' +
          '<td><span class="tipo-etiqueta">' + esc(d.estado) + '</span>' +
            (d.mensaje_admin ? '<br><small><strong>Msg admin:</strong> ' + esc(d.mensaje_admin) + '</small>' : '') +
          '</td>' +
          '<td>' +
            '<button type="button" class="btn-mini" data-estado-donacion="verificado" data-id="' + esc(d.id) + '">Verificar</button> ' +
            '<button type="button" class="btn-mini" data-estado-donacion="rechazado" data-id="' + esc(d.id) + '">Rechazar</button>' +
          '</td>' +
        '</tr>';
      }).join('');
      $$('[data-estado-donacion]', tbody).forEach((b) => {
        b.addEventListener('click', () => cambiarEstadoDonacion(b.getAttribute('data-id'), b.getAttribute('data-estado-donacion'), b));
      });
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="7" class="vacio">' + esc(error.message) + '</td></tr>';
    }
  }

  async function eliminarTaller(id, boton) {
    if (!id || !confirm('¿Eliminar este taller?')) return;
    if (boton) boton.disabled = true;
    try {
      await sb.eliminarTaller(id);
      aviso('ok', 'Taller eliminado.');
      cargarTalleres();
    } catch (error) {
      aviso('error', 'No se pudo eliminar el taller: ' + esc(error.message));
      if (boton) boton.disabled = false;
    }
  }

  async function eliminarNivel(id, boton) {
    if (!id || !confirm('¿Eliminar este premio de donación?')) return;
    if (boton) boton.disabled = true;
    try {
      await sb.eliminarNivelDonacion(id);
      aviso('ok', 'Premio eliminado.');
      cargarNiveles();
    } catch (error) {
      aviso('error', 'No se pudo eliminar el premio: ' + esc(error.message));
      if (boton) boton.disabled = false;
    }
  }

  async function cambiarEstadoInscripcion(id, estado, boton) {
    if (!id) return;
    let motivo = '';
    let mensajeAdmin = '';
    if (estado === 'cancelado') {
      motivo = String(prompt('Motivo de la cancelación (el cliente lo verá en su perfil):') || '').trim();
      if (!motivo) {
        aviso('error', 'La cancelación necesita un motivo para avisar al cliente.');
        return;
      }
    }
    // Pedir mensaje del admin para cualquier cambio de estado
    mensajeAdmin = String(prompt('Mensaje para el cliente (opcional):') || '').trim();
    if (boton) boton.disabled = true;
    try {
      await sb.actualizarEstadoInscripcion(id, estado, motivo, mensajeAdmin);
      aviso('ok', estado === 'cancelado'
        ? 'Inscripción cancelada. El motivo ya es visible para el cliente.'
        : 'Inscripción marcada como ' + estado + '.');
      cargarInscripciones();
      cargarTalleres();
    } catch (error) {
      aviso('error', 'No se pudo actualizar la inscripción: ' + esc(error.message));
      if (boton) boton.disabled = false;
    }
  }

  async function eliminarInscripcion(id, boton) {
    if (!id || !confirm('¿Eliminar esta inscripción? El cupo volverá a quedar disponible.')) return;
    if (boton) boton.disabled = true;
    try {
      await sb.eliminarInscripcion(id);
      aviso('ok', 'Inscripción eliminada. El cupo queda libre.');
      cargarInscripciones();
      cargarTalleres();
    } catch (error) {
      aviso('error', 'No se pudo eliminar la inscripción: ' + esc(error.message));
      if (boton) boton.disabled = false;
    }
  }

  async function cambiarEstadoDonacion(id, estado, boton) {
    if (!id) return;
    const mensajeAdmin = String(prompt('Mensaje para el donante (opcional):') || '').trim();
    if (boton) boton.disabled = true;
    try {
      await sb.actualizarEstadoDonacion(id, estado, mensajeAdmin);
      aviso('ok', 'Donación marcada como ' + estado + '.');
      cargarDonaciones();
    } catch (error) {
      aviso('error', 'No se pudo actualizar la donación: ' + esc(error.message));
      if (boton) boton.disabled = false;
    }
  }

  async function cargarUsuarios() {
    const tbody = $('#tabla-usuarios');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" class="vacio">Cargando…</td></tr>';
    try {
      console.log('cargarUsuarios: llamando sb.listarUsuarios()');
      const items = await sb.listarUsuarios();
      console.log('cargarUsuarios: resultado:', items);
      if (!items.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="vacio">No hay usuarios registrados.</td></tr>';
        return;
      }
      const adminEmail = auth.ADMIN_EMAIL;
      tbody.innerHTML = items.map((u) => {
        const esAdmin = u.email === adminEmail;
        const rol = esAdmin ? 'admin' : (u.role || 'cliente');
        const rolTexto = rol === 'admin' ? 'Administrador' : 'Cliente';
        const ultimoAcceso = u.ultimo_acceso ? new Date(u.ultimo_acceso).toLocaleString('es-PE') : 'Nunca';
        const creado = u.creado_en ? new Date(u.creado_en).toLocaleString('es-PE') : '—';
        return '<tr>' +
          '<td>' + esc(u.email) + '</td>' +
          '<td>' + esc(u.nombre) + '</td>' +
          '<td><span class="tipo-etiqueta">' + esc(rolTexto) + '</span></td>' +
          '<td>' + esc(ultimoAcceso) + '</td>' +
          '<td>' + esc(creado) + '</td>' +
          '<td>' +
            (esAdmin
              ? '<span class="fuente">(cuenta principal)</span>'
              : '<button type="button" class="btn-mini" data-cambiar-rol="' + esc(u.email) + '" data-rol-nuevo="' + (rol === 'admin' ? 'cliente' : 'admin') + '">' +
                  (rol === 'admin' ? 'Quitar admin' : 'Hacer admin') +
                '</button>') +
          '</td>' +
        '</tr>';
      }).join('');
      $$('[data-cambiar-rol]', tbody).forEach((b) => {
        b.addEventListener('click', () => cambiarRolUsuario(b.getAttribute('data-cambiar-rol'), b.getAttribute('data-rol-nuevo'), b));
      });
    } catch (error) {
      tbody.innerHTML = '<tr><td colspan="6" class="vacio">' + esc(error.message) + '</td></tr>';
    }
  }

  async function cambiarRolUsuario(email, nuevoRol, boton) {
    if (!email || !confirm('¿Cambiar rol de ' + email + ' a ' + (nuevoRol === 'admin' ? 'Administrador' : 'Cliente') + '?')) return;
    if (boton) boton.disabled = true;
    try {
      await sb.actualizarRolUsuario(email, nuevoRol);
      aviso('ok', 'Rol actualizado para ' + email + '.');
      cargarUsuarios();
    } catch (error) {
      aviso('error', 'No se pudo actualizar el rol: ' + esc(error.message));
      if (boton) boton.disabled = false;
    }
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
