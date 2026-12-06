/* Integración con Supabase para las consultas del museo:
   - Donaciones (con premio, imagen, dirección y código Yape).
   - Inscripciones a talleres (con código Yape si el taller es de pago).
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
    if (/does not exist|schema cache|could not find the table|relation .* does not exist/i.test(texto)) {
      return 'Falta una tabla o columna en Supabase. Ejecuta el archivo supabase-schema.sql en el SQL Editor.';
    }
    return texto || 'No se pudo guardar la consulta.';
  }

  function recordar(datos) {
    if (window.MuseoAuth && typeof window.MuseoAuth.recordarRegistro === 'function') {
      window.MuseoAuth.recordarRegistro(datos);
    }
  }

  function usuarioActual() {
    return window.MuseoAuth && typeof window.MuseoAuth.getUser === 'function'
      ? window.MuseoAuth.getUser()
      : null;
  }

  function irALogin(volver) {
    const destino = volver || (location.pathname.split('/').pop() || 'indice.html') + location.search + location.hash;
    location.href = 'login.html?redirect=' + encodeURIComponent(destino);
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
      edad: datos.edad === '' || datos.edad == null ? null : Math.max(0, Math.min(120, Number(datos.edad) || 0)),
      tipo_donacion: String(datos.tipo_donacion || 'yape'),
      monto: datos.monto === '' || datos.monto == null ? null : Number(datos.monto),
      nivel_recompensa: String(datos.nivel_recompensa || '').trim(),
      direccion_entrega: datos.direccion_entrega ? String(datos.direccion_entrega).trim() : null,
      codigo_yape: datos.codigo_yape ? String(datos.codigo_yape).trim() : null,
      premio_imagen: datos.premio_imagen ? String(datos.premio_imagen).trim() : null,
      mensaje: datos.mensaje ? String(datos.mensaje).trim() : null,
      acepta_terminos: true,
      estado: 'pendiente'
    };
    if (payload.codigo_yape && !/^\d{3}$/.test(payload.codigo_yape)) {
      throw new Error('El código de Yape debe tener exactamente 3 dígitos.');
    }
    let { error } = await sb.from('donaciones').insert(payload);
    if (error && /codigo_yape|premio_imagen|direccion_entrega|edad/i.test(String(error.message || ''))) {
      const sinNuevos = Object.assign({}, payload);
      const extra = [];
      if (sinNuevos.direccion_entrega) extra.push('Entrega: ' + sinNuevos.direccion_entrega);
      if (sinNuevos.codigo_yape) extra.push('Código Yape: ' + sinNuevos.codigo_yape);
      if (sinNuevos.premio_imagen) extra.push('Imagen premio: ' + sinNuevos.premio_imagen);
      if (sinNuevos.edad != null) extra.push('Edad: ' + sinNuevos.edad);
      delete sinNuevos.direccion_entrega;
      delete sinNuevos.codigo_yape;
      delete sinNuevos.premio_imagen;
      delete sinNuevos.edad;
      sinNuevos.mensaje = (extra.join(' · ') + ' ' + (sinNuevos.mensaje || '')).trim();
      const reintento = await sb.from('donaciones').insert(sinNuevos);
      error = reintento.error;
    }
    if (error) throw new Error(mensajeError(error));
    recordar({
      tipo: 'donacion',
      codigo: payload.codigo,
      titulo: payload.nivel_recompensa,
      monto: payload.monto,
      direccion: payload.direccion_entrega,
      codigo_yape: payload.codigo_yape,
      premio_imagen: payload.premio_imagen,
      edad: payload.edad,
      estado: payload.estado,
      email: payload.email
    });
    return payload;
  }

  /* ===================== INSCRIPCIONES A TALLERES ===================== */

  async function inscribirTaller(datos) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const esUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(datos.taller_id || ''));
    const payload = {
      codigo: codigo('INS'),
      taller_id: esUuid ? String(datos.taller_id) : null,
      taller_nombre: String(datos.taller_nombre || '').trim(),
      nombre: String(datos.nombre || '').trim(),
      email: String(datos.email || '').trim().toLowerCase(),
      telefono: datos.telefono ? String(datos.telefono).trim() : null,
      edad: datos.edad === '' || datos.edad == null ? null : Math.max(0, Math.min(120, Number(datos.edad) || 0)),
      cantidad: datos.cantidad === '' || datos.cantidad == null ? 1 : Math.max(1, Number(datos.cantidad) || 1),
      mensaje: datos.mensaje ? String(datos.mensaje).trim() : null,
      codigo_yape: datos.codigo_yape ? String(datos.codigo_yape).trim() : null,
      acepta_terminos: true,
      estado: 'nuevo'
    };
    if (!payload.taller_nombre) throw new Error('Elige un taller.');
    if (!payload.nombre) throw new Error('Escribe tu nombre.');
    if (!payload.email) throw new Error('Escribe tu correo.');
    if (payload.codigo_yape && !/^\d{3}$/.test(payload.codigo_yape)) {
      throw new Error('El código de Yape debe tener exactamente 3 dígitos.');
    }
    let { error } = await sb.from('inscripciones_taller').insert(payload);
    if (error && /codigo_yape|edad/i.test(String(error.message || ''))) {
      const sinNuevos = Object.assign({}, payload);
      const extra = [];
      if (sinNuevos.codigo_yape) extra.push('Código Yape: ' + sinNuevos.codigo_yape);
      if (sinNuevos.edad != null) extra.push('Edad: ' + sinNuevos.edad);
      delete sinNuevos.codigo_yape;
      delete sinNuevos.edad;
      sinNuevos.mensaje = (extra.join(' · ') + ' ' + (sinNuevos.mensaje || '')).trim();
      const reintento = await sb.from('inscripciones_taller').insert(sinNuevos);
      error = reintento.error;
    }
    if (error) throw new Error(mensajeError(error));
    recordar({
      tipo: 'inscripcion',
      codigo: payload.codigo,
      titulo: payload.taller_nombre,
      cantidad: payload.cantidad,
      codigo_yape: payload.codigo_yape,
      edad: payload.edad,
      estado: payload.estado,
      email: payload.email
    });
    return payload;
  }

  async function listarInscripciones() {
    const sb = getCliente();
    if (!sb) return [];
    const { data, error } = await sb
      .from('inscripciones_taller')
      .select('*')
      .order('creado_en', { ascending: false });
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function actualizarEstadoInscripcion(id, estado, motivo, mensajeAdmin) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const cambios = {
      estado: estado,
      motivo_cancelacion: estado === 'cancelado' ? String(motivo || '').trim() || null : null,
      mensaje_admin: mensajeAdmin ? String(mensajeAdmin).trim() || null : null
    };
    let { error } = await sb.from('inscripciones_taller').update(cambios).eq('id', id);
    if (error && /motivo_cancelacion|mensaje_admin/i.test(String(error.message || ''))) {
      delete cambios.motivo_cancelacion;
      delete cambios.mensaje_admin;
      const reintento = await sb.from('inscripciones_taller').update(cambios).eq('id', id);
      error = reintento.error;
    }
    if (error) throw new Error(mensajeError(error));
  }

  async function listarInscripcionesPorEmail(email) {
    const sb = getCliente();
    const correo = String(email || '').trim().toLowerCase();
    if (!sb || !correo) return [];
    const columnas = 'codigo,estado,motivo_cancelacion,mensaje_admin,taller_nombre,cantidad,creado_en';
    let { data, error } = await sb
      .from('inscripciones_taller')
      .select(columnas)
      .eq('email', correo);
    if (error && /motivo_cancelacion|mensaje_admin/i.test(String(error.message || ''))) {
      const reintento = await sb
        .from('inscripciones_taller')
        .select('codigo,estado,taller_nombre,cantidad,creado_en')
        .eq('email', correo);
      data = reintento.data;
      error = reintento.error;
    }
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function listarOcupacion() {
    const sb = getCliente();
    if (!sb) return [];
    const { data, error } = await sb
      .from('inscripciones_taller')
      .select('taller_id,cantidad,estado');
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function eliminarInscripcion(id) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const { error } = await sb.from('inscripciones_taller').delete().eq('id', id);
    if (error) throw new Error(mensajeError(error));
  }

  async function listarDonaciones() {
    const sb = getCliente();
    if (!sb) return [];
    const { data, error } = await sb
      .from('donaciones')
      .select('*')
      .order('creado_en', { ascending: false });
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function listarDonacionesPorEmail(email) {
    const sb = getCliente();
    const correo = String(email || '').trim().toLowerCase();
    if (!sb || !correo) return [];
    const columnas = 'codigo,estado,mensaje_admin,nivel_recompensa,monto,direccion_entrega,codigo_yape,premio_imagen,edad,creado_en';
    let { data, error } = await sb
      .from('donaciones')
      .select(columnas)
      .eq('email', correo);
    if (error && /mensaje_admin/i.test(String(error.message || ''))) {
      const reintento = await sb
        .from('donaciones')
        .select('codigo,estado,nivel_recompensa,monto,direccion_entrega,codigo_yape,premio_imagen,edad,creado_en')
        .eq('email', correo);
      data = reintento.data;
      error = reintento.error;
    }
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function listarUsuarios() {
    const sb = getCliente();
    if (!sb) {
      console.error('listarUsuarios: Supabase client not available');
      return [];
    }
    console.log('listarUsuarios: querying usuarios table...');
    const { data, error } = await sb
      .from('usuarios')
      .select('email,nombre,role,ultimo_acceso,creado_en')
      .order('creado_en', { ascending: false });
    console.log('listarUsuarios: result:', { data, error });
    if (error) throw new Error(mensajeError(error));
    return data || [];
  }

  async function actualizarRolUsuario(email, role) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    if (!['cliente', 'admin'].includes(role)) throw new Error('Rol inválido');
    const { error } = await sb
      .from('usuarios')
      .update({ role: role })
      .eq('email', email);
    if (error) throw new Error(mensajeError(error));
  }

  async function actualizarUltimoAcceso(email) {
    const sb = getCliente();
    if (!sb) return;
    try {
      await sb
        .from('usuarios')
        .update({ ultimo_acceso: new Date().toISOString() })
        .eq('email', email);
    } catch (error) {
      console.warn('No se pudo actualizar último acceso:', error);
    }
  }

  async function actualizarEstadoDonacion(id, estado, mensajeAdmin) {
    const sb = getCliente();
    if (!sb) throw new Error('Supabase no está configurado.');
    const cambios = {
      estado: estado,
      verificado_por: 'Panel HA',
      verificado_en: new Date().toISOString(),
      mensaje_admin: mensajeAdmin ? String(mensajeAdmin).trim() || null : null
    };
    const { error } = await sb
      .from('donaciones')
      .update(cambios)
      .eq('id', id);
    if (error) throw new Error(mensajeError(error));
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

  async function obtenerTaller(id) {
    const sb = getCliente();
    if (!sb || !id) return null;
    const { data, error } = await sb
      .from('talleres')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(mensajeError(error));
    return data || null;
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
      imagen: datos.imagen ? String(datos.imagen).trim() : null,
      orden: datos.orden === '' || datos.orden == null ? 0 : Number(datos.orden),
      activo: datos.activo !== false
    };
    if (!payload.nivel) throw new Error('Escribe el nombre del nivel.');
    if (!payload.recompensa) throw new Error('Escribe la recompensa del nivel.');
    let { data, error } = await sb.from('niveles_donacion').insert(payload).select().single();
    if (error && /imagen/i.test(String(error.message || ''))) {
      const sinImagen = Object.assign({}, payload);
      delete sinImagen.imagen;
      const reintento = await sb.from('niveles_donacion').insert(sinImagen).select().single();
      data = reintento.data;
      error = reintento.error;
    }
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
      'Edad: ' + (datos.edad || 'no indicada'),
      'Tipo: ' + datos.tipo_donacion,
      'Monto: ' + (datos.monto ? 'S/ ' + datos.monto : 'no indicado'),
      'Recompensa: ' + datos.nivel_recompensa,
      'Dirección de entrega: ' + (datos.direccion_entrega || 'no indicada'),
      'Código Yape: ' + (datos.codigo_yape || 'no indicado'),
      'Imagen del premio: ' + (datos.premio_imagen || 'no indicada'),
      'Mensaje: ' + (datos.mensaje || 'sin mensaje')
    ].join('\n');
  }

  function modoLocal(form, resumen, html) {
    mostrarAviso(form, 'pendiente', html +
      '<div class="acciones"><button type="button" class="btn btn-piedra" data-copiar-consulta>Copiar consulta</button></div>');
    const boton = form.querySelector('[data-copiar-consulta]');
    if (boton) {
      boton.addEventListener('click', () => {
        navigator.clipboard?.writeText(resumen);
        avisar('Consulta copiada al portapapeles.', 'ok');
      });
    }
    avisar('Modo local: la consulta no se guardó.', 'pendiente');
  }

  function enlazarDonacion() {
    const form = document.querySelector('#form-donacion');
    if (!form) return;

    const selectNivel = form.querySelector('[name="nivel_recompensa"]');
    const inputMonto = form.querySelector('[name="monto"]');
    const inputDireccion = form.querySelector('[name="direccion_entrega"]');
    const inputCodigo = form.querySelector('[name="codigo_yape"]');
    const inputImagen = form.querySelector('[name="premio_imagen"]');
    const inputNombre = form.querySelector('[name="nombre"]');
    const inputEmail = form.querySelector('[name="email"]');
    const preview = form.querySelector('#don-premio-preview');
    const previewImg = form.querySelector('#don-premio-imagen');
    const previewTexto = form.querySelector('#don-premio-texto');
    const user = usuarioActual();
    if (user) {
      if (inputNombre && !inputNombre.value) inputNombre.value = user.nombre || '';
      if (inputEmail && !inputEmail.value) inputEmail.value = user.email || '';
    }

    function sinRecompensa(valor) {
      return !valor || /sin recompensa/i.test(String(valor));
    }

    function actualizarPreview() {
      if (!selectNivel) return;
      const opcion = selectNivel.selectedOptions[0];
      const sin = sinRecompensa(selectNivel.value);
      const imagen = opcion && opcion.dataset ? (opcion.dataset.imagen || '') : '';
      if (inputImagen) inputImagen.value = sin ? '' : imagen;
      if (preview) preview.hidden = sin || !imagen;
      if (previewImg) {
        if (imagen) {
          previewImg.src = imagen;
          previewImg.alt = opcion ? opcion.textContent.trim() : 'Premio de donación';
        } else {
          previewImg.removeAttribute('src');
          previewImg.alt = '';
        }
      }
      if (previewTexto) previewTexto.textContent = opcion && !sin ? opcion.textContent.trim() : '';
    }

    function actualizarDireccion() {
      if (!inputDireccion || !selectNivel) return;
      const sin = sinRecompensa(selectNivel.value);
      inputDireccion.required = !sin;
      const campo = inputDireccion.closest('.campo');
      if (campo) campo.classList.toggle('campo-opcional', sin);
      if (inputCodigo) inputCodigo.required = true;
      actualizarPreview();
    }

    if (selectNivel && disponible()) {
      listarNivelesDonacion(true).then((items) => {
        if (!items.length) return;
        selectNivel.innerHTML = '<option value="Sin recompensa">Sin recompensa (solo apoyar)</option>' + items.map((n) => {
          const valor = n.nivel + ' — ' + n.recompensa;
          return '<option value="' + esc(valor) + '" data-monto="' + esc(n.monto_minimo) + '" data-imagen="' + esc(n.imagen || '') + '">' +
            esc(n.nivel) + ' — S/ ' + esc(n.monto_minimo) + ' · ' + esc(n.recompensa) +
            '</option>';
        }).join('');
        actualizarDireccion();
      }).catch(() => { /* conserva las opciones locales */ });
    }

    if (inputCodigo) {
      inputCodigo.addEventListener('input', () => {
        inputCodigo.value = inputCodigo.value.replace(/\D/g, '').slice(0, 3);
      });
    }

    if (selectNivel) {
      selectNivel.addEventListener('change', () => {
        const opcion = selectNivel.selectedOptions[0];
        if (opcion && opcion.dataset.monto && inputMonto && !inputMonto.value) {
          inputMonto.value = opcion.dataset.monto;
        }
        actualizarDireccion();
      });
      actualizarDireccion();
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const trampa = form.querySelector('[name="sitio_web"]');
      if (trampa && trampa.value) {
        mostrarAviso(form, 'error', 'No se pudo enviar la consulta.');
        return;
      }
      if (!usuarioActual()) {
        mostrarAviso(form, 'pendiente', '<strong>Inicia sesión para donar y recibir tu premio.</strong> <a href="login.html?redirect=' + encodeURIComponent('donaciones.html#formulario') + '">Iniciar sesión / Registrarme</a>');
        return;
      }
      const datos = Object.fromEntries(new FormData(form).entries());
      const sinPremio = sinRecompensa(datos.nivel_recompensa);
      const valido = validar(form, {
        nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
        email: (v) => emailValido(v) || 'Escribe un correo válido.',
        tipo_donacion: (v) => Boolean(v) || 'Elige el tipo de donación.',
        nivel_recompensa: (v) => Boolean(v) || 'Elige el nivel o recompensa.',
        monto: (v) => v === '' || (Number(v) >= 0 && !Number.isNaN(Number(v))) || 'El monto debe ser un número positivo.',
        edad: (v) => v === '' || (Number(v) >= 0 && Number(v) <= 120) || 'La edad debe estar entre 0 y 120.',
        direccion_entrega: (v) => sinPremio || v.trim().length >= 6 || 'Escribe la dirección donde entregaremos tu premio.',
        codigo_yape: (v) => /^\d{3}$/.test(v.trim()) || 'Escribe el código de Yape de 3 dígitos.',
        acepta_terminos: (v, campo) => campo.checked || 'Debes aceptar los términos para enviar.'
      });
      if (!valido) return;

      const boton = form.querySelector('[type="submit"]');
      if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = 'Enviando…'; }

      if (!disponible()) {
        modoLocal(form, resumenDonacion(datos), '<strong>Modo local: la consulta no se envió ni se guardó.</strong> ' + motivoNoDisponible() + '. Guarda tu comprobante y conserva esta consulta. El equipo verificará tu comprobante.');
        if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Enviar consulta'; }
        return;
      }

      try {
        const guardado = await enviarDonacion(datos);
        const premio = sinPremio ? 'sin premio físico' : ('premio: <strong>' + esc(datos.nivel_recompensa) + '</strong>');
        const entrega = datos.direccion_entrega ? ' La entrega se coordinará en: <strong>' + esc(datos.direccion_entrega) + '</strong>.' : '';
        const codigoYape = datos.codigo_yape ? ' Código Yape: <strong>' + esc(datos.codigo_yape) + '</strong>.' : '';
        mostrarAviso(form, 'ok', '<strong>¡Gracias!</strong> Tu donación quedó registrada con el código <strong>' + esc(guardado.codigo) + '</strong> (' + premio + ').' + codigoYape + entrega + ' Estado inicial: pendiente de verificación. Puedes revisarla en <a href="cuenta.html">Mi cuenta</a>.');
        avisar('Donación registrada. El equipo coordinará la entrega.', 'ok');
        form.reset();
        if (user) {
          if (inputNombre) inputNombre.value = user.nombre || '';
          if (inputEmail) inputEmail.value = user.email || '';
        }
        actualizarDireccion();
      } catch (error) {
        mostrarAviso(form, 'error', '<strong>No se pudo registrar.</strong> ' + esc(error.message));
        avisar('No se pudo registrar la donación.', 'error');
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

  function hoyISO() {
    const fecha = new Date();
    return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
  }

  function tallerVencido(fecha) {
    if (!fecha) return false;
    return String(fecha).slice(0, 10) < hoyISO();
  }

  function ocupadosPorTaller(inscripciones) {
    const mapa = {};
    (inscripciones || []).forEach((i) => {
      if (!i.taller_id || i.estado === 'cancelado') return;
      mapa[i.taller_id] = (mapa[i.taller_id] || 0) + (Number(i.cantidad) || 1);
    });
    return mapa;
  }

  async function renderTalleresPublicos() {
    const cont = document.querySelector('#lista-talleres');
    if (!cont) return;
    if (!disponible()) {
      cont.innerHTML = '<p class="fuente">Los talleres se mostrarán cuando Supabase esté configurado.</p>';
      return;
    }
    try {
      const todas = await listarTalleres(true);
      const items = todas.filter((t) => !tallerVencido(t.fecha));
      if (!items.length) {
        cont.innerHTML = '<p class="fuente">No hay talleres vigentes. Las actividades ya realizadas se retiran automáticamente.</p>';
        return;
      }
      let ocupados = {};
      let conteoOk = true;
      try {
        ocupados = ocupadosPorTaller(await listarOcupacion());
      } catch (error) {
        conteoOk = false;
      }
      cont.innerHTML = items.map((t) => {
        const meta = [];
        if (t.fecha) meta.push(formatFecha(t.fecha));
        if (t.horario) meta.push(t.horario);
        if (t.lugar) meta.push(t.lugar);
        const precio = t.precio != null ? 'S/ ' + Number(t.precio).toFixed(2) : 'Precio a coordinar';
        const usados = ocupados[t.id] || 0;
        const disponibles = t.cupos != null && conteoOk ? Math.max(0, Number(t.cupos) - usados) : null;
        const lleno = disponibles === 0;
        const cuposTexto = disponibles == null
          ? 'Cupos: por confirmar'
          : (lleno ? 'Lleno' : 'Cupos disponibles: ' + disponibles + ' de ' + t.cupos);
        const accion = lleno
          ? '<span class="btn btn-piedra" aria-disabled="true" style="opacity:.6;cursor:not-allowed">Taller lleno</span>'
          : '<a class="btn btn-oro btn-inscribir" href="inscripcion.html?taller=' + encodeURIComponent(t.id) + '">Inscribirme</a>';
        return '<article class="tarjeta-experiencia' + (lleno ? ' taller-lleno' : '') + '">' +
          '<span class="icono-exp" aria-hidden="true">🏺</span>' +
          '<h3>' + esc(t.nombre) + '</h3>' +
          '<p>' + esc(t.descripcion || '') + '</p>' +
          '<p class="fuente">' + esc(meta.join(' · ')) + '</p>' +
          '<p class="fuente"><strong>' + esc(cuposTexto) + '</strong></p>' +
          '<span class="flecha">' + esc(precio) + '</span>' +
          accion +
          '</article>';
      }).join('');
    } catch (error) {
      cont.innerHTML = '<p class="fuente">No se pudieron cargar los talleres.</p>';
    }
  }

  async function renderNivelesPublicos() {
    const cont = document.querySelector('#lista-niveles-donacion');
    if (!cont) return;
    if (!disponible()) return;
    try {
      const items = await listarNivelesDonacion(true);
      if (!items.length) return;
      cont.innerHTML = items.map((n) => {
        const valor = n.nivel + ' — ' + n.recompensa;
        const imagen = n.imagen
          ? '<img class="premio-img" src="' + esc(n.imagen) + '" alt="' + esc(n.recompensa) + '" loading="lazy">'
          : '<span class="icono" aria-hidden="true">🏅</span>';
        return '<li class="recompensa">' + imagen + '<span><strong>' + esc(n.nivel) + ' · S/ ' + esc(n.monto_minimo) + '</strong><br><small>' +
          esc(n.recompensa) + (n.descripcion ? ' — ' + esc(n.descripcion) : '') + '</small></span>' +
          '<button type="button" class="btn-mini btn-elegir-premio" data-valor="' + esc(valor) + '" data-monto="' + esc(n.monto_minimo) + '" data-imagen="' + esc(n.imagen || '') + '">Elegir premio</button></li>';
      }).join('');
      cont.querySelectorAll('.btn-elegir-premio').forEach((boton) => {
        boton.addEventListener('click', () => {
          const form = document.querySelector('#form-donacion');
          const select = form ? form.querySelector('[name="nivel_recompensa"]') : null;
          if (select) {
            const valor = boton.getAttribute('data-valor');
            const existe = Array.prototype.some.call(select.options, (o) => o.value === valor);
            if (!existe) {
              const opcion = document.createElement('option');
              opcion.value = valor;
              opcion.textContent = valor;
              opcion.dataset.imagen = boton.getAttribute('data-imagen') || '';
              select.appendChild(opcion);
            }
            select.value = valor;
            const monto = form.querySelector('[name="monto"]');
            if (monto && !monto.value) monto.value = boton.getAttribute('data-monto') || '';
            select.dispatchEvent(new Event('change'));
          }
          if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    } catch (error) {
      /* conserva la lista local de recompensas */
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    enlazarDonacion();
    renderTalleresPublicos();
    renderNivelesPublicos();
  });

  window.MuseoSupabase = {
    disponible: disponible,
    getCliente: getCliente,
    enviarDonacion: enviarDonacion,
    inscribirTaller: inscribirTaller,
    listarInscripciones: listarInscripciones,
    listarInscripcionesPorEmail: listarInscripcionesPorEmail,
    listarOcupacion: listarOcupacion,
    actualizarEstadoInscripcion: actualizarEstadoInscripcion,
    eliminarInscripcion: eliminarInscripcion,
    listarDonaciones: listarDonaciones,
    listarDonacionesPorEmail: listarDonacionesPorEmail,
    actualizarEstadoDonacion: actualizarEstadoDonacion,
    listarUsuarios: listarUsuarios,
    actualizarRolUsuario: actualizarRolUsuario,
    actualizarUltimoAcceso: actualizarUltimoAcceso,
    listarTalleres: listarTalleres,
    obtenerTaller: obtenerTaller,
    crearTaller: crearTaller,
    eliminarTaller: eliminarTaller,
    listarNivelesDonacion: listarNivelesDonacion,
    crearNivelDonacion: crearNivelDonacion,
    eliminarNivelDonacion: eliminarNivelDonacion
  };
})();
