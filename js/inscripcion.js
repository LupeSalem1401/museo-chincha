/* Página de inscripción a un taller concreto.
   - Carga el taller desde Supabase con ?taller=UUID.
   - Si el taller es de pago, pide el código de Yape de 3 dígitos.
   - Guarda la inscripción en public.inscripciones_taller. */
(function () {
  'use strict';

  const auth = window.MuseoAuth;
  const sb = window.MuseoSupabase;
  const form = document.querySelector('#form-inscripcion-taller');
  if (!form) return;

  const titulo = document.querySelector('#taller-titulo');
  const resumen = document.querySelector('#taller-resumen');
  const pago = document.querySelector('#pago-yape');
  const campoCodigo = document.querySelector('#campo-codigo-yape');
  const inputCodigo = document.querySelector('#ins-codigo');
  const avisoSesion = document.querySelector('#aviso-sesion');
  const inputTallerId = document.querySelector('#ins-taller-id');
  const inputTallerNombre = document.querySelector('#ins-taller-nombre');
  const inputNombre = document.querySelector('#ins-nombre');
  const inputEmail = document.querySelector('#ins-email');

  let tallerActual = null;
  let esDePago = false;
  let cuposDisponibles = null;

  function hoyISO() {
    const fecha = new Date();
    return fecha.getFullYear() + '-' + String(fecha.getMonth() + 1).padStart(2, '0') + '-' + String(fecha.getDate()).padStart(2, '0');
  }

  function contarOcupados(inscripciones, tallerId) {
    return (inscripciones || [])
      .filter((i) => String(i.taller_id) === String(tallerId) && i.estado !== 'cancelado')
      .reduce((total, i) => total + (Number(i.cantidad) || 1), 0);
  }

  function textoCupos(taller, disponibles) {
    if (disponibles == null) return 'Por confirmar';
    if (disponibles === 0) return 'Lleno';
    return disponibles + ' de ' + taller.cupos + ' disponibles';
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

  function fecha(valor) {
    if (!valor) return '';
    const f = new Date(String(valor) + 'T00:00:00');
    if (Number.isNaN(f.getTime())) return String(valor);
    return f.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  function dinero(valor) {
    if (valor == null || valor === '') return 'Por coordinar';
    return 'S/ ' + Number(valor).toFixed(2);
  }

  function aviso(tipo, html) {
    if (!avisoSesion) return;
    avisoSesion.hidden = false;
    avisoSesion.innerHTML = '<div class="aviso ' + tipo + '" role="status"><div>' + html + '</div></div>';
  }

  function respuesta(tipo, html) {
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

  function validar(reglas) {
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
      respuesta('error', 'Revisa los campos marcados. No se envió nada.');
    }
    return valido;
  }

  function actualizarSesion() {
    const user = auth ? auth.getUser() : null;
    if (user) {
      if (inputNombre && !inputNombre.value) inputNombre.value = user.nombre || '';
      if (inputEmail && !inputEmail.value) inputEmail.value = user.email || '';
      if (avisoSesion) avisoSesion.hidden = true;
      return;
    }
    const volver = 'inscripcion.html' + location.search + location.hash;
    aviso('pendiente', '<strong>Inicia sesión para completar tu inscripción.</strong> ' +
      '<a href="login.html?redirect=' + encodeURIComponent(volver) + '">Iniciar sesión / Registrarme</a>');
  }

  async function cargar() {
    const id = new URLSearchParams(location.search).get('taller');
    if (!id) {
      if (titulo) titulo.textContent = 'Taller no indicado';
      if (resumen) resumen.innerHTML = '<p>No se indicó qué taller quieres reservar. <a href="talleres.html">Vuelve a la lista de talleres</a>.</p>';
      form.hidden = true;
      return;
    }
    if (!sb || !sb.disponible()) {
      if (titulo) titulo.textContent = 'No se pudo cargar el taller';
      if (resumen) resumen.innerHTML = '<p>La conexión con Supabase no está disponible. Intenta más tarde o envía tu consulta desde el <a href="talleres.html#inscripcion">formulario de talleres</a>.</p>';
      form.hidden = true;
      return;
    }
    try {
      const taller = await sb.obtenerTaller(id);
      if (!taller) {
        if (titulo) titulo.textContent = 'Taller no encontrado';
        if (resumen) resumen.innerHTML = '<p>Este taller ya no está disponible. <a href="talleres.html">Ver talleres publicados</a>.</p>';
        form.hidden = true;
        return;
      }
      tallerActual = taller;
      esDePago = Number(taller.precio) > 0;

      if (taller.fecha && String(taller.fecha).slice(0, 10) < hoyISO()) {
        if (titulo) titulo.textContent = taller.nombre;
        if (resumen) {
          resumen.innerHTML = '<div class="aviso pendiente" role="status"><div><strong>Actividad finalizada.</strong> Este taller ya se realizó y fue retirado de las inscripciones. <a href="talleres.html">Ver talleres vigentes</a>.</div></div>';
        }
        form.hidden = true;
        return;
      }

      let inscripciones = [];
      let conteoOk = true;
      try {
        inscripciones = await sb.listarOcupacion();
      } catch (error) {
        conteoOk = false;
      }
      const ocupados = contarOcupados(inscripciones, taller.id);
      cuposDisponibles = taller.cupos != null && conteoOk ? Math.max(0, Number(taller.cupos) - ocupados) : null;

      if (titulo) titulo.textContent = taller.nombre;
      if (inputTallerId) inputTallerId.value = taller.id;
      if (inputTallerNombre) inputTallerNombre.value = taller.nombre;

      const datos = [];
      if (taller.fecha) datos.push('<dt>Fecha</dt><dd>' + esc(fecha(taller.fecha)) + '</dd>');
      if (taller.horario) datos.push('<dt>Horario</dt><dd>' + esc(taller.horario) + '</dd>');
      if (taller.lugar) datos.push('<dt>Lugar</dt><dd>' + esc(taller.lugar) + '</dd>');
      datos.push('<dt>Precio</dt><dd>' + esc(dinero(taller.precio)) + '</dd>');
      datos.push('<dt>Cupos</dt><dd><span id="taller-cupos-disponibles">' + esc(textoCupos(taller, cuposDisponibles)) + '</span></dd>');

      if (resumen) {
        resumen.innerHTML =
          (taller.descripcion ? '<p>' + esc(taller.descripcion) + '</p>' : '') +
          '<dl class="ficha-datos">' + datos.join('') + '</dl>' +
          (esDePago
            ? '<p class="etiqueta-pago">Taller de pago: se solicitará el código de Yape de 3 dígitos.</p>'
            : '<p class="etiqueta-gratis">Taller gratuito: no se solicita código de Yape.</p>');
      }

      if (pago) pago.hidden = !esDePago;
      if (campoCodigo) campoCodigo.hidden = !esDePago;
      if (inputCodigo) {
        inputCodigo.required = esDePago;
        if (!esDePago) inputCodigo.value = '';
      }
      if (cuposDisponibles === 0) {
        form.hidden = true;
        aviso('pendiente', '<strong>Taller lleno.</strong> Ya no quedan cupos disponibles para este taller. <a href="talleres.html">Ver otros talleres</a>.');
        return;
      }
      actualizarSesion();
    } catch (error) {
      if (titulo) titulo.textContent = 'No se pudo cargar el taller';
      if (resumen) resumen.innerHTML = '<p>' + esc(error.message) + '</p>';
      form.hidden = true;
    }
  }

  if (inputCodigo) {
    inputCodigo.addEventListener('input', () => {
      inputCodigo.value = inputCodigo.value.replace(/\D/g, '').slice(0, 3);
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const trampa = form.querySelector('[name="sitio_web"]');
    if (trampa && trampa.value) {
      respuesta('error', 'No se pudo enviar la inscripción.');
      return;
    }
    if (!tallerActual) {
      respuesta('error', 'Primero elige un taller válido.');
      return;
    }
    if (!auth || !auth.getUser()) {
      actualizarSesion();
      aviso('pendiente', '<strong>Inicia sesión para completar tu inscripción.</strong> ' +
        '<a href="login.html?redirect=' + encodeURIComponent('inscripcion.html' + location.search + location.hash) + '">Iniciar sesión / Registrarme</a>');
      return;
    }

    const datos = Object.fromEntries(new FormData(form).entries());
    const reglas = {
      nombre: (v) => v.trim().length >= 2 || 'Escribe tu nombre.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Escribe un correo válido.',
      edad: (v) => v === '' || (Number(v) >= 0 && Number(v) <= 120) || 'La edad debe estar entre 0 y 120.',
      cantidad: (v) => (Number(v) >= 1 && Number(v) <= 20) || 'Indica entre 1 y 20 personas.',
      acepta_terminos: (v, campo) => campo.checked || 'Debes aceptar los términos para inscribirte.'
    };
    if (esDePago) {
      reglas.codigo_yape = (v) => /^\d{3}$/.test(v.trim()) || 'Escribe el código de Yape de 3 dígitos.';
    }
    if (!validar(reglas)) return;

    try {
      const inscripciones = await sb.listarOcupacion();
      const ocupados = contarOcupados(inscripciones, tallerActual.id);
      const disponibles = tallerActual.cupos != null ? Math.max(0, Number(tallerActual.cupos) - ocupados) : null;
      const pedidas = Number(datos.cantidad) || 1;
      if (disponibles != null && (disponibles === 0 || pedidas > disponibles)) {
        respuesta('error', disponibles === 0
          ? '<strong>Taller lleno.</strong> Ya no quedan cupos disponibles.'
          : '<strong>Cupos insuficientes.</strong> Solo quedan ' + disponibles + ' cupo(s) disponible(s).');
        return;
      }
    } catch (error) { /* si no se puede verificar, se intenta registrar */ }

    const boton = form.querySelector('[type="submit"]');
    if (boton) { boton.disabled = true; boton.dataset.texto = boton.textContent; boton.textContent = 'Enviando…'; }

    try {
      const guardado = await sb.inscribirTaller({
        taller_id: tallerActual.id,
        taller_nombre: tallerActual.nombre,
        nombre: datos.nombre,
        email: datos.email,
        telefono: datos.telefono,
        edad: datos.edad,
        cantidad: datos.cantidad,
        mensaje: datos.mensaje,
        codigo_yape: esDePago ? datos.codigo_yape : null,
        acepta_terminos: true
      });
      const yape = guardado.codigo_yape ? ' Código Yape: <strong>' + esc(guardado.codigo_yape) + '</strong>.' : '';
      respuesta('ok', '<strong>¡Inscripción registrada!</strong> Código <strong>' + esc(guardado.codigo) + '</strong> para <strong>' + esc(guardado.taller_nombre) + '</strong>.' + yape +
        ' El equipo te contactará para confirmar tu cupo. Revisa tus registros en <a href="cuenta.html">Mi cuenta</a>.');
      if (window.MuseoUI && typeof window.MuseoUI.toast === 'function') {
        window.MuseoUI.toast('Inscripción registrada.', 'ok');
      }
      if (tallerActual.cupos != null && cuposDisponibles != null) {
        cuposDisponibles = Math.max(0, cuposDisponibles - (Number(datos.cantidad) || 1));
        const cuposEl = document.querySelector('#taller-cupos-disponibles');
        if (cuposEl) cuposEl.textContent = textoCupos(tallerActual, cuposDisponibles);
      }
      form.reset();
      if (inputTallerId) inputTallerId.value = tallerActual.id;
      if (inputTallerNombre) inputTallerNombre.value = tallerActual.nombre;
      const user = auth.getUser();
      if (user) {
        if (inputNombre) inputNombre.value = user.nombre || '';
        if (inputEmail) inputEmail.value = user.email || '';
      }
      if (campoCodigo) campoCodigo.hidden = !esDePago;
      if (inputCodigo) inputCodigo.required = esDePago;
    } catch (error) {
      respuesta('error', '<strong>No se pudo inscribir.</strong> ' + esc(error.message));
      if (window.MuseoUI && typeof window.MuseoUI.toast === 'function') {
        window.MuseoUI.toast('No se pudo registrar la inscripción.', 'error');
      }
    } finally {
      if (boton) { boton.disabled = false; boton.textContent = boton.dataset.texto || 'Enviar inscripción'; }
    }
  });

  document.addEventListener('DOMContentLoaded', cargar);
})();
