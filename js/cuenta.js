/* Vista de cliente: perfil, inscripciones y donaciones guardadas en el navegador. */
(function () {
  'use strict';

  const auth = window.MuseoAuth;
  const sb = window.MuseoSupabase;
  const cont = document.querySelector('#cuenta-contenido');
  if (!auth || !cont) return;

  function esc(valor) {
    if (window.MuseoUI && typeof window.MuseoUI.escapar === 'function') {
      return window.MuseoUI.escapar(valor);
    }
    return String(valor == null ? '' : valor)
      .replace(/&/g, '&')
      .replace(/</g, '<')
      .replace(/>/g, '>')
      .replace(/"/g, '"')
      .replace(/'/g, '&#039;');
  }

  function fecha(valor) {
    if (!valor) return '';
    const f = new Date(valor);
    if (Number.isNaN(f.getTime())) return String(valor);
    return f.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  function etiquetaEstado(estado) {
    const mapa = {
      nuevo: 'Pendiente',
      contactado: 'Contactado',
      confirmado: 'Confirmado',
      cancelado: 'Cancelado',
      pendiente: 'Pendiente',
      verificado: 'Verificado',
      rechazado: 'Rechazado'
    };
    return mapa[estado] || estado || 'Pendiente';
  }

  function sinSesion() {
    cont.innerHTML =
      '<div class="auth-card">' +
        '<span class="etiqueta">Acceso de clientes</span>' +
        '<h2 class="titulo-grande" style="font-size:clamp(1.5rem,3.4vw,2rem);margin-top:.4rem">Inicia sesión para ver tu cuenta</h2>' +
        '<p>Ingresa con tu correo para inscribirte a talleres, donar y revisar tus registros.</p>' +
        '<div class="acciones" style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1rem">' +
          '<a class="btn btn-oro" href="login.html?redirect=' + encodeURIComponent('cuenta.html') + '">Iniciar sesión / Registrarme</a>' +
          '<a class="btn btn-piedra" href="talleres.html">Ver talleres</a>' +
        '</div>' +
      '</div>';
  }

  function tarjetaRegistro(r) {
    const inscripcion = r.tipo === 'inscripcion';
    const tipo = inscripcion ? 'Inscripción a taller' : 'Donación';
    const icono = inscripcion ? '🏺' : '♥';
    const estado = String(r.estado || (inscripcion ? 'nuevo' : 'pendiente'));
    const detalles = [];
    if (r.titulo) detalles.push(r.titulo);
    if (r.cantidad) detalles.push(r.cantidad + ' persona(s)');
    if (r.monto != null) detalles.push('S/ ' + Number(r.monto).toFixed(2));
    if (r.edad != null && r.edad !== '') detalles.push('Edad: ' + r.edad);
    if (r.codigo_yape) detalles.push('Código Yape: ' + r.codigo_yape);
    if (r.direccion) detalles.push('Entrega: ' + r.direccion);
    const imagen = r.premio_imagen
      ? '<img class="registro-premio" src="' + esc(r.premio_imagen) + '" alt="Premio: ' + esc(r.titulo || '') + '" loading="lazy">'
      : '';

    let bloqueEstado = '';
    const msgAdmin = r.mensaje_admin ? String(r.mensaje_admin) : '';
    if (inscripcion && estado === 'cancelado') {
      const motivo = r.motivo_cancelacion ? String(r.motivo_cancelacion) : 'No se indicó un motivo.';
      const aceptar = r.codigo
        ? '<div style="margin-top:.6rem"><button type="button" class="btn btn-oro" data-aceptar-cancelacion="' + esc(r.codigo) + '">Aceptar</button></div>'
        : '';
      bloqueEstado =
        '<div class="aviso error" role="status"><div>' +
          '<strong>Solicitud cancelada.</strong> Motivo: ' + esc(motivo) + '. ' +
          (msgAdmin ? '<br><strong>Mensaje del equipo:</strong> ' + esc(msgAdmin) + '. ' : '') +
          'Si fue una confusión, comunícate al <a href="https://wa.me/51928312588" target="_blank" rel="noopener">928 312 588</a> (Yape). ' +
          'Al aceptar, esta solicitud se quitará de tu perfil y solo coordinarás por teléfono.' +
          aceptar +
        '</div></div>';
    } else if (inscripcion && estado === 'confirmado') {
      bloqueEstado =
        '<div class="aviso ok" role="status"><div>' +
          '<strong>¡Inscripción confirmada!</strong> El equipo verificó tu registro. ' +
          (msgAdmin ? '<br><strong>Mensaje del equipo:</strong> ' + esc(msgAdmin) + '. ' : '') +
          'Presenta tus datos al llegar al evento de manera presencial; usaremos la información que brindaste.' +
        '</div></div>';
    } else if (inscripcion) {
      bloqueEstado =
        '<div class="aviso pendiente" role="status"><div>' +
          '<strong>Pendiente de confirmación.</strong> El equipo revisará tu inscripción y te contactará. ' +
          'Puedes adelantar tu coordinación al <a href="https://wa.me/51928312588" target="_blank" rel="noopener">928 312 588</a>.' +
        '</div></div>';
    } else if (!inscripcion && (estado === 'verificado' || estado === 'rechazado')) {
      const estadoTexto = estado === 'verificado' ? 'verificada' : 'rechazada';
      bloqueEstado =
        '<div class="aviso ' + (estado === 'verificado' ? 'ok' : 'error') + '" role="status"><div>' +
          '<strong>Donación ' + estadoTexto + '.</strong> ' +
          (msgAdmin ? '<br><strong>Mensaje del equipo:</strong> ' + esc(msgAdmin) + '. ' : '') +
          (estado === 'verificado'
            ? 'Tu premio se entregará en la dirección indicada. Coordina la entrega al <a href="https://wa.me/51928312588" target="_blank" rel="noopener">928 312 588</a>.'
            : 'Si tienes dudas, comunícate al <a href="https://wa.me/51928312588" target="_blank" rel="noopener">928 312 588</a>.') +
        '</div></div>';
    } else if (!inscripcion) {
      bloqueEstado =
        '<div class="aviso pendiente" role="status"><div>' +
          '<strong>Donación pendiente de verificación.</strong> El equipo revisará tu comprobante y te contactará.' +
        '</div></div>';
    }

    return '<article class="registro-card' + (estado === 'cancelado' || estado === 'rechazado' ? ' registro-cancelado' : '') + '">' +
      '<span class="registro-icono" aria-hidden="true">' + icono + '</span>' +
      '<div class="registro-cuerpo">' +
        '<span class="tipo-etiqueta">' + esc(tipo) + '</span>' +
        '<h3>' + esc(r.titulo || tipo) + '</h3>' +
        '<p>' + esc(detalles.join(' · ')) + '</p>' +
        '<p class="fuente">Código <strong>' + esc(r.codigo || '—') + '</strong> · Estado: <strong>' + esc(etiquetaEstado(estado)) + '</strong>' + (r.guardadoEn ? ' · ' + esc(fecha(r.guardadoEn)) : '') + '</p>' +
        bloqueEstado +
      '</div>' +
      imagen +
    '</article>';
  }

  function registrosDelUsuario(user) {
    return auth.leerRegistros().filter((r) => {
      if (!r.email) return true;
      return auth.normalizarEmail(r.email) === auth.normalizarEmail(user.email);
    });
  }

  function combinarConRemotos(registros, remotosInscripciones, remotosDonaciones, user) {
    const aceptadas = auth.leerCancelacionesAceptadas();
    const porCodigoIns = {};
    (remotosInscripciones || []).forEach((i) => { porCodigoIns[String(i.codigo)] = i; });
    const porCodigoDon = {};
    (remotosDonaciones || []).forEach((d) => { porCodigoDon[String(d.codigo)] = d; });

    const resultado = registros.map((r) => {
      if (r.tipo === 'inscripcion') {
        const remoto = porCodigoIns[String(r.codigo)];
        if (!remoto) return r;
        const estado = remoto.estado || r.estado;
        const motivo = estado === 'cancelado' ? (remoto.motivo_cancelacion || '') : '';
        const msgAdmin = remoto.mensaje_admin || '';
        auth.actualizarRegistro(r.codigo, { estado: estado, motivo_cancelacion: motivo, mensaje_admin: msgAdmin });
        return Object.assign({}, r, { estado: estado, motivo_cancelacion: motivo, mensaje_admin: msgAdmin });
      } else if (r.tipo === 'donacion') {
        const remoto = porCodigoDon[String(r.codigo)];
        if (!remoto) return r;
        const estado = remoto.estado || r.estado;
        const msgAdmin = remoto.mensaje_admin || '';
        auth.actualizarRegistro(r.codigo, { estado: estado, mensaje_admin: msgAdmin });
        return Object.assign({}, r, { estado: estado, mensaje_admin: msgAdmin });
      }
      return r;
    });

    (remotosInscripciones || []).forEach((i) => {
      const codigo = String(i.codigo);
      if (resultado.some((r) => String(r.codigo) === codigo && r.tipo === 'inscripcion')) return;
      resultado.push({
        tipo: 'inscripcion',
        codigo: i.codigo,
        titulo: i.taller_nombre,
        cantidad: i.cantidad,
        estado: i.estado,
        motivo_cancelacion: i.estado === 'cancelado' ? (i.motivo_cancelacion || '') : '',
        mensaje_admin: i.mensaje_admin || '',
        email: user.email,
        guardadoEn: i.creado_en
      });
    });

    (remotosDonaciones || []).forEach((d) => {
      const codigo = String(d.codigo);
      if (resultado.some((r) => String(r.codigo) === codigo && r.tipo === 'donacion')) return;
      resultado.push({
        tipo: 'donacion',
        codigo: d.codigo,
        titulo: d.nivel_recompensa,
        monto: d.monto,
        direccion: d.direccion_entrega,
        codigo_yape: d.codigo_yape,
        premio_imagen: d.premio_imagen,
        edad: d.edad,
        estado: d.estado,
        mensaje_admin: d.mensaje_admin || '',
        email: user.email,
        guardadoEn: d.creado_en
      });
    });

    return resultado
      .filter((r) => !(r.estado === 'cancelado' && aceptadas.indexOf(String(r.codigo)) >= 0))
      .sort((a, b) => new Date(b.guardadoEn || 0) - new Date(a.guardadoEn || 0));
  }

  function sincronizarEstados(registros, user) {
    if (!sb || !sb.disponible()) return Promise.resolve(registros);
    return Promise.all([
      sb.listarInscripcionesPorEmail(user.email),
      sb.listarDonacionesPorEmail ? sb.listarDonacionesPorEmail(user.email) : Promise.resolve([])
    ]).then(([remotosInscripciones, remotosDonaciones]) => {
      return combinarConRemotos(registros, remotosInscripciones, remotosDonaciones, user);
    }).catch(() => registros);
  }

  async function render() {
    const user = auth.getUser();
    if (!user) {
      sinSesion();
      return;
    }
    const registros = await sincronizarEstados(registrosDelUsuario(user), user);
    pintar(user, registros);
  }

  function pintar(user, registros) {
    const admin = auth.isAdmin(user);
    const lista = registros.length
      ? registros.map(tarjetaRegistro).join('')
      : '<div class="estado-vacio"><strong>Aún no tienes registros</strong>Inscríbete a un taller o registra una donación para verlos aquí.</div>';

    cont.innerHTML =
      '<div class="cuenta-cabecera">' +
        '<div>' +
          '<span class="etiqueta">Sesión activa</span>' +
          '<h2 class="titulo-grande" style="font-size:clamp(1.6rem,3.6vw,2.3rem);margin:.3rem 0">' + esc(user.nombre) + '</h2>' +
          '<p>' + esc(user.email) + ' · <span class="badge-rol ' + (admin ? 'admin' : 'cliente') + '">' + (admin ? 'Admin' : 'Cliente') + '</span></p>' +
        '</div>' +
        '<button type="button" class="btn btn-piedra" id="cuenta-salir">Cerrar sesión</button>' +
      '</div>' +
      '<div class="cuenta-acciones">' +
        '<a class="btn btn-oro" href="talleres.html#inscripcion">Inscribirme a un taller</a>' +
        '<a class="btn btn-piedra" href="donaciones.html#formulario">Donar y elegir premio</a>' +
        (admin ? '<a class="btn btn-fantasma" href="admin.html">Panel admin</a>' : '') +
      '</div>' +
      '<h3 class="titulo-grande" style="font-size:clamp(1.3rem,2.8vw,1.8rem);margin-top:2rem">Mis registros</h3>' +
      '<p class="fuente">Los registros se guardan en este navegador y el estado se actualiza cuando el equipo confirma o cancela tu solicitud.</p>' +
      '<div class="registros-lista">' + lista + '</div>';

    const salir = cont.querySelector('#cuenta-salir');
    if (salir) {
      salir.addEventListener('click', () => {
        auth.logout();
        location.href = 'indice.html';
      });
    }

    cont.querySelectorAll('[data-aceptar-cancelacion]').forEach((boton) => {
      boton.addEventListener('click', () => {
        const codigo = boton.getAttribute('data-aceptar-cancelacion');
        auth.aceptarCancelacion(codigo);
        auth.eliminarRegistro(codigo);
        if (window.MuseoUI && typeof window.MuseoUI.toast === 'function') {
          window.MuseoUI.toast('Solicitud retirada de tu perfil. Coordina por teléfono.', 'ok');
        }
        render();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', render);
})();