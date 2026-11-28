/* Integración con Supabase para las consultas del museo:
   - Donaciones (con nivel/recompensa y referencia del comprobante).
   - Participación en los proyectos.
   No contiene secretos: solo usa la URL y la anon/public key de
   window.MUSEO_CONFIG. Si no están configuradas, los formularios
   funcionan en modo local y avisan que no se guardó nada. */
(function () {
  'use strict';

  const config = window.MUSEO_CONFIG || {};
  const SUPABASE_URL = String(config.supabaseUrl || '').trim();
  const SUPABASE_ANON_KEY = String(config.supabaseAnonKey || '').trim();
  const TIENE_CREDENCIALES = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

  let cliente = null;

  function tieneLibreria() {
    return Boolean(window.supabase && typeof window.supabase.createClient === 'function');
  }

  function disponible() {
    return TIENE_CREDENCIALES && tieneLibreria();
  }

  function motivoNoDisponible() {
    if (!TIENE_CREDENCIALES) return 'Configura Supabase en <code>js/config.js</code>';
    if (!tieneLibreria()) return 'No se pudo cargar la librería de Supabase (CDN)';
    return 'Supabase no está disponible';
  }

  function getCliente() {
    if (!disponible()) return null;
    if (!cliente) {
      cliente = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return cliente;
  }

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

  function avisar(mensaje, tipo) {
    if (window.MuseoUI && typeof window.MuseoUI.toast === 'function') {
      window.MuseoUI.toast(mensaje, tipo);
    }
  }

  function codigo(prefijo) {
    const fecha = new Date();
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const d = String(fecha.getDate()).padStart(2, '0');
    const azar = Math.random().toString(36).slice(2, 6).toUpperCase();
    return prefijo + '-' + y + m + d + '-' + azar;
  }

  function emailValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(valor || '').trim());
  }

  function mensajeError(error) {
    const texto = String((error && error.message) || '');
    if (/row-level security/i.test(texto)) {
      return 'El registro no cumple las reglas de seguridad. Revisa que aceptes los términos.';
    }
    if (/duplicate key/i.test(texto)) {
      return 'Ya existe un registro con ese código. Intenta enviar de nuevo.';
    }
    if (/network|fetch|failed/i.test(texto)) {
      return 'No se pudo conectar con Supabase. Revisa tu conexión.';
    }
    return texto || 'No se pudo guardar la consulta.';
  }

  /* ===================== API ===================== */

  async function enviarDonacion(datos) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const payload = {
      codigo: codigo('DON'),
      nombre: String(datos.nombre || '').trim(),
      email: String(datos.email || '').trim().toLowerCase(),
      telefono: datos.telefono ? String(datos.telefono).trim() : null,
      tipo_donacion: String(datos.tipo_donacion || 'yape'),
      monto: datos.monto === '' || datos.monto == null ? null : Number(datos.monto),
      nivel_recompensa: String(datos.nivel_recompensa || '').trim(),
      referencia_comprobante: datos.referencia_comprobante ? String(datos.referencia_comprobante).trim() : null,
      mensaje: datos.mensaje ? String(datos.mensaje).trim() : null,
      acepta_terminos: true,
      estado: 'pendiente'
    };
    const { error } = await sb.from('donaciones').insert(payload);
    if (error) throw new Error(mensajeError(error));
    return payload;
  }

  async function enviarParticipacion(datos) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const payload = {
      codigo: codigo('PAR'),
      nombre: String(datos.nombre || '').trim(),
      email: String(datos.email || '').trim().toLowerCase(),
      telefono: datos.telefono ? String(datos.telefono).trim() : null,
      proyecto_id: datos.proyecto_id ? String(datos.proyecto_id).trim() : null,
      proyecto: String(datos.proyecto || '').trim(),
      rol: String(datos.rol || 'voluntario'),
      disponibilidad: datos.disponibilidad ? String(datos.disponibilidad).trim() : null,
      mensaje: String(datos.mensaje || '').trim(),
      acepta_terminos: true,
      estado: 'nuevo'
    };
    const { error } = await sb.from('participaciones').insert(payload);
    if (error) throw new Error(mensajeError(error));
    return payload;
  }

  async function cargarProyectos() {
    const sb = getCliente();
    if (!sb) return [];
    const { data, error } = await sb
      .from('proyectos')
      .select('id, nombre')
      .eq('activo', true)
      .order('orden', { ascending: true });
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  /* ===================== TALLERES ===================== */

  async function listarTalleres(soloActivos) {
    const sb = getCliente();
    if (!sb) return [];
    let consulta = sb
      .from('talleres')
      .select('*')
      .order('fecha', { ascending: true, nullsFirst: false })
      .order('creado_en', { ascending: false });
    if (soloActivos) consulta = consulta.eq('activo', true);
    const { data, error } = await consulta;
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function crearTaller(datos) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const payload = {
      nombre: String(datos.nombre || '').trim(),
      descripcion: datos.descripcion ? String(datos.descripcion).trim() : null,
      fecha: datos.fecha ? String(datos.fecha) : null,
      horario: datos.horario ? String(datos.horario).trim() : null,
      lugar: datos.lugar ? String(datos.lugar).trim() : null,
      precio: datos.precio === '' || datos.precio == null ? null : Number(datos.precio),
      cupos: datos.cupos === '' || datos.cupos == null ? null : Number(datos.cupos),
      activo: datos.activo !== false
    };
    if (!payload.nombre) throw new Error('Escribe el nombre del taller.');
    const { data, error } = await sb.from('talleres').insert(payload).select().single();
    if (error) throw new Error(mensajeError(error));
    return data;
  }

  async function eliminarTaller(id) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const { error } = await sb.from('talleres').delete().eq('id', id);
    if (error) throw new Error(mensajeError(error));
  }

  /* ===================== NIVELES DE DONACIÓN ===================== */

  async function listarNivelesDonacion(soloActivos) {
    const sb = getCliente();
    if (!sb) return [];
    let consulta = sb
      .from('niveles_donacion')
      .select('*')
      .order('orden', { ascending: true })
      .order('monto_minimo', { ascending: true });
    if (soloActivos) consulta = consulta.eq('activo', true);
    const { data, error } = await consulta;
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function crearNivelDonacion(datos) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const payload = {
      nivel: String(datos.nivel || '').trim(),
      monto_minimo: datos.monto_minimo === '' || datos.monto_minimo == null ? 0 : Number(datos.monto_minimo),
      recompensa: String(datos.recompensa || '').trim(),
      descripcion: datos.descripcion ? String(datos.descripcion).trim() : null,
      orden: datos.orden === '' || datos.orden == null ? 0 : Number(datos.orden),
      activo: datos.activo !== false
    };
    if (!payload.nivel) throw new Error('Escribe el nombre del nivel.');
    if (!payload.recompensa) throw new Error('Escribe la recompensa del nivel.');
    const { data, error } = await sb.from('niveles_donacion').insert(payload).select().single();
    if (error) throw new Error(mensajeError(error));
    return data;
  }

  async function eliminarNivelDonacion(id) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const { error } = await sb.from('niveles_donacion').delete().eq('id', id);
    if (error) throw new Error(mensajeError(error));
  }

  /* ===================== FORMULARIOS ===================== */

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

  function validar(form, reglas) {
    let valido = true;
    Object.keys(reglas).forEach((nombre) => {
      const campo = form.querySelector('[name="' + nombre + '"]');
      if (!campo) return;
      const resultado = reglas[nombre](campo.value || '', campo);
      const contenedor = campo.closest('.campo') || campo.parentElement;
      let error = contenedor ? contenedor.querySelector('.error-campo') : null;
      if (!error) {
        error = document.createElement('div');
        error.className = 'error-campo';
        campo.insertAdjacentElement('afterend', error);
      }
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
      if (primero) primero.focus();
      mostrarAviso(form, 'error', 'Revisa los campos marcados. No se envió nada.');
    }
    return valido;
  }

  function resumenDonacion(datos) {
    return [
      'Consulta de donación — HA',
      'Nombre: ' + datos.nombre,
      'Correo: ' + datos.email,
      'Teléfono: ' + (datos.telefono || 'no indicado'),
      'Tipo: ' + datos.tipo_donacion,
      'Monto: ' + (datos.monto ? 'S/ ' + datos.monto : 'no indicado'),
      'Recompensa: ' + datos.nivel_recompensa,
      'Referencia: ' + (datos.referencia_comprobante || 'no indicada'),
      'Mensaje: ' + (datos.mensaje || 'sin mensaje')
    ].join('\n');
  }

  function resumenParticipacion(datos) {
    return [
      'Consulta para participar — HA',
      'Nombre: ' + datos.nombre,
      'Correo: ' + datos.email,
      'Teléfono: ' + (datos.telefono || 'no indicado'),
      'Proyecto: ' + datos.proyecto,
      'Rol: ' + datos.rol,
      'Disponibilidad: ' + (datos.disponibilidad || 'no indicada'),
      'Mensaje: ' + datos.mensaje
    ].join('\n');
  }

  function modoLocal(form, resumen, html) {
    const texto = encodeURIComponent(resumen);
    mostrarAviso(form, 'pendiente', html +
      '<div class="acciones"><a class="btn btn-oro" target="_blank" rel="noopener noreferrer" href="https://wa.me/51928312588?text=' + texto + '">Coordinar por WhatsApp</a></div>');
    avisar('Modo local: la consulta no se guardó.', 'pendiente');
  }

  function enlazarDonacion() {
    const form = document.querySelector('#form-donacion');
    if (!form) return;

    const selectNivel = form.querySelector('[name="nivel_recompensa"]');
    const inputMonto = form.querySelector('[name="monto"]');
    if (selectNivel && disponible()) {
      listarNivelesDonacion(true).then((items) => {
        if (!items.length) return;
        selectNivel.innerHTML = '<option value="">Elige un nivel</option>' + items.map((n) =>
          '<option value="' + esc(n.nivel) + '" data-monto="' + esc(n.monto_minimo) + '">' +
          esc(n.nivel) + ' — S/ ' + esc(n.monto_minimo) + ' · ' + esc(n.recompensa) +
          '</option>'
        ).join('');
        selectNivel.addEventListener('change', () => {
          const opcion = selectNivel.selectedOptions[0];
          if (opcion && opcion.dataset.monto && inputMonto && !inputMonto.value) {
            inputMonto.value = opcion.dataset.monto;
          }
        });
      }).catch(() => { /* conserva las opciones locales */ });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const trampa = form.querySelector('[name="sitio_web"]');
      if (trampa && trampa.value) {
        mostrarAviso(form, 'error', 'No se pudo enviar la consulta.');
        return;
      }
      const datos = Object.fromEntries(new FormData(form).entries());
      const valido = validar(form, {
        nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
        email: (v) => emailValido(v) || 'Escribe un correo válido.',
        tipo_donacion: (v) => Boolean(v) || 'Elige el tipo de donación.',
        nivel_recompensa: (v) => Boolean(v) || 'Elige el nivel o recompensa.',
        monto: (v) => v === '' || (Number(v) >= 0 && !Number.isNaN(Number(v))) || 'El monto debe ser un número positivo.',
        acepta_terminos: (v, campo) => campo.checked || 'Debes aceptar los términos para enviar.'
      });
      if (!valido) return;

      const boton = form.querySelector('[type="submit"]');
      if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = 'Enviando…'; }

      if (!disponible()) {
        modoLocal(form, resumenDonacion(datos), '<strong>Modo local: la consulta no se envió ni se guardó.</strong> ' + motivoNoDisponible() + '. También puedes coordinar por WhatsApp. El equipo verificará tu comprobante.');
        if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Enviar consulta'; }
        return;
      }

      try {
        const guardado = await enviarDonacion(datos);
        mostrarAviso(form, 'ok', '<strong>¡Gracias!</strong> Tu consulta de donación quedó registrada con el código <strong>' + esc(guardado.codigo) + '</strong>. Estado inicial: pendiente de verificación. El equipo te contactará para confirmar la recompensa.');
        avisar('Consulta de donación registrada.', 'ok');
        form.reset();
      } catch (error) {
        mostrarAviso(form, 'error', '<strong>No se pudo registrar.</strong> ' + esc(error.message));
        avisar('No se pudo registrar la donación.', 'error');
      } finally {
        if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Enviar consulta'; }
      }
    });
  }

  function enlazarParticipacion() {
    const form = document.querySelector('#form-participacion');
    if (!form) return;

    const select = form.querySelector('[name="proyecto"]');
    if (select && disponible()) {
      const seleccionActual = select.value;
      cargarProyectos().then((items) => {
        if (!items.length) return;
        select.innerHTML = items.map((p) =>
          '<option value="' + esc(p.id) + '" data-nombre="' + esc(p.nombre) + '">' + esc(p.nombre) + '</option>'
        ).join('');
        if (seleccionActual && Array.prototype.some.call(select.options, function (o) { return o.value === seleccionActual; })) {
          select.value = seleccionActual;
        }
      }).catch(() => { /* conserva las opciones locales */ });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const trampa = form.querySelector('[name="sitio_web"]');
      if (trampa && trampa.value) {
        mostrarAviso(form, 'error', 'No se pudo enviar la consulta.');
        return;
      }
      const datos = Object.fromEntries(new FormData(form).entries());
      const opcion = select && select.selectedOptions && select.selectedOptions[0];
      datos.proyecto_id = opcion && opcion.dataset.nombre ? select.value : null;
      datos.proyecto = opcion ? (opcion.dataset.nombre || opcion.textContent) : (datos.proyecto || '');

      const valido = validar(form, {
        nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
        email: (v) => emailValido(v) || 'Escribe un correo válido.',
        proyecto: (v) => Boolean(v) || 'Elige un proyecto.',
        rol: (v) => Boolean(v) || 'Elige cómo te gustaría participar.',
        mensaje: (v) => v.trim().length >= 10 || 'Cuéntanos brevemente tu interés (mínimo 10 caracteres).',
        acepta_terminos: (v, campo) => campo.checked || 'Debes aceptar los términos para enviar.'
      });
      if (!valido) return;

      const boton = form.querySelector('[type="submit"]');
      if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = 'Enviando…'; }

      if (!disponible()) {
        modoLocal(form, resumenParticipacion(datos), '<strong>Modo local: la consulta no se envió ni se guardó.</strong> ' + motivoNoDisponible() + '. También puedes coordinar por WhatsApp con el equipo.');
        if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Enviar consulta'; }
        return;
      }

      try {
        const guardado = await enviarParticipacion(datos);
        mostrarAviso(form, 'ok', '<strong>¡Gracias por sumarte!</strong> Tu consulta quedó registrada con el código <strong>' + esc(guardado.codigo) + '</strong>. Estado inicial: nuevo. El equipo se pondrá en contacto contigo.');
        avisar('Consulta de participación registrada.', 'ok');
        form.reset();
      } catch (error) {
        mostrarAviso(form, 'error', '<strong>No se pudo registrar.</strong> ' + esc(error.message));
        avisar('No se pudo registrar la participación.', 'error');
      } finally {
        if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Enviar consulta'; }
      }
    });
  }

  function formatFecha(valor) {
    if (!valor) return '';
    const fecha = new Date(String(valor) + 'T00:00:00');
    if (Number.isNaN(fecha.getTime())) return String(valor);
    return fecha.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  async function renderTalleresPublicos() {
    const cont = document.querySelector('#lista-talleres');
    if (!cont) return;
    if (!disponible()) {
      cont.innerHTML = '<p class="fuente">Los talleres se mostrarán cuando Supabase esté configurado.</p>';
      return;
    }
    try {
      const items = await listarTalleres(true);
      if (!items.length) {
        cont.innerHTML = '<p class="fuente">Aún no hay talleres publicados. El equipo puede crearlos desde el panel admin.</p>';
        return;
      }
      cont.innerHTML = items.map((t) => {
        const meta = [];
        if (t.fecha) meta.push(formatFecha(t.fecha));
        if (t.horario) meta.push(t.horario);
        if (t.lugar) meta.push(t.lugar);
        const precio = t.precio != null ? 'S/ ' + Number(t.precio).toFixed(2) : 'Precio a coordinar';
        const cupos = t.cupos != null ? t.cupos + ' cupos' : '';
        return '<article class="tarjeta-experiencia">' +
          '<span class="icono-exp" aria-hidden="true">🏺</span>' +
          '<h3>' + esc(t.nombre) + '</h3>' +
          '<p>' + esc(t.descripcion || '') + '</p>' +
          '<p class="fuente">' + esc(meta.join(' · ')) + '</p>' +
          '<span class="flecha">' + esc(precio) + (cupos ? ' · ' + esc(cupos) : '') + '</span>' +
          '</article>';
      }).join('');
    } catch (error) {
      cont.innerHTML = '<p class="fuente">No se pudieron cargar los talleres.</p>';
    }
  }

  async function renderNivelesPublicos() {
    const cont = document.querySelector('#lista-niveles-donacion');
    if (!cont) return;
    if (!disponible()) {
      cont.innerHTML = '<li class="recompensa"><span class="icono">🏅</span><span>Los niveles se mostrarán cuando Supabase esté configurado.</span></li>';
      return;
    }
    try {
      const items = await listarNivelesDonacion(true);
      if (!items.length) {
        cont.innerHTML = '<li class="recompensa"><span class="icono">🏅</span><span>Aún no hay niveles publicados.</span></li>';
        return;
      }
      cont.innerHTML = items.map((n) =>
        '<li class="recompensa"><span class="icono">🏅</span><span><strong>' + esc(n.nivel) + ' · S/ ' + esc(n.monto_minimo) + '</strong><br><small>' +
        esc(n.recompensa) + (n.descripcion ? ' — ' + esc(n.descripcion) : '') + '</small></span><span class="nivel">Nivel</span></li>'
      ).join('');
    } catch (error) {
      cont.innerHTML = '<li class="recompensa"><span class="icono">🏅</span><span>No se pudieron cargar los niveles.</span></li>';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    enlazarDonacion();
    enlazarParticipacion();
    renderTalleresPublicos();
    renderNivelesPublicos();
  });

  window.MuseoSupabase = {
    disponible: disponible,
    getCliente: getCliente,
    enviarDonacion: enviarDonacion,
    enviarParticipacion: enviarParticipacion,
    cargarProyectos: cargarProyectos,
    listarTalleres: listarTalleres,
    crearTaller: crearTaller,
    eliminarTaller: eliminarTaller,
    listarNivelesDonacion: listarNivelesDonacion,
    crearNivelDonacion: crearNivelDonacion,
    eliminarNivelDonacion: eliminarNivelDonacion
  };
})();
