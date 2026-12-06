(function () {
  'use strict';

  const auth = window.MuseoAuth;
  const form = document.querySelector('#form-login');
  const aviso = document.querySelector('#login-aviso');
  const sesion = document.querySelector('#login-sesion');
  if (!auth || !form) return;

  const campoNombre = document.querySelector('#campo-login-nombre');
  const campoConfirmar = document.querySelector('#campo-login-confirmar');
  const inputNombre = form.querySelector('[name="nombre"]');
  const inputConfirmar = form.querySelector('[name="confirmar"]');
  const botonEnviar = document.querySelector('#login-submit');
  const ayuda = document.querySelector('#login-ayuda');
  const botonesModo = Array.from(document.querySelectorAll('[data-modo]'));
  let modo = 'ingresar';

  function aplicarModo(nuevo) {
    modo = nuevo === 'registrar' ? 'registrar' : 'ingresar';
    const registrando = modo === 'registrar';
    if (campoNombre) campoNombre.hidden = !registrando;
    if (campoConfirmar) campoConfirmar.hidden = !registrando;
    if (inputNombre) inputNombre.required = registrando;
    if (inputConfirmar) inputConfirmar.required = registrando;
    const password = form.querySelector('[name="password"]');
    if (password) password.setAttribute('autocomplete', registrando ? 'new-password' : 'current-password');
    if (botonEnviar) botonEnviar.textContent = registrando ? 'Crear cuenta' : 'Ingresar';
    if (ayuda) {
      ayuda.innerHTML = registrando
        ? 'Crea tu cuenta con nombre, correo y una contraseña fuerte: mínimo 8 caracteres con mayúscula, minúscula, número y símbolo. Se guarda cifrada (hash SHA-256) en este navegador como demostración.'
        : 'Ingresa con el correo y la contraseña con los que te registraste. Si aún no tienes cuenta, pulsa <strong>Registrarme</strong>.';
    }
    botonesModo.forEach((b) => {
      const activo = b.getAttribute('data-modo') === modo;
      b.classList.toggle('activo', activo);
      b.setAttribute('aria-selected', activo ? 'true' : 'false');
    });
    if (aviso) aviso.innerHTML = '';
  }

  botonesModo.forEach((b) => b.addEventListener('click', () => aplicarModo(b.getAttribute('data-modo'))));
  aplicarModo('ingresar');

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

  function mostrar(tipo, html) {
    if (!aviso) return;
    aviso.innerHTML = '<div class="aviso ' + tipo + '" role="status"><div>' + html + '</div></div>';
  }

  function destino(user) {
    const params = new URLSearchParams(location.search);
    const redirect = params.get('redirect');
    if (redirect && !/^[a-z]+:\/\//i.test(redirect) && redirect.indexOf('//') !== 0) {
      if (!auth.isAdmin(user) && /^admin\.html/i.test(redirect)) return 'cuenta.html';
      return redirect;
    }
    return user && user.role === 'admin' ? 'admin.html' : 'cuenta.html';
  }

  function mostrarSesion(user) {
    if (!sesion) return;
    form.hidden = true;
    sesion.hidden = false;
    const admin = auth.isAdmin(user);
    const accesos = admin
      ? '<a class="btn btn-oro" href="admin.html">Ir al panel admin</a>' +
        '<a class="btn btn-piedra" href="talleres.html">Ver talleres</a>'
      : '<a class="btn btn-oro" href="talleres.html#inscripcion">Inscribirme a un taller</a>' +
        '<a class="btn btn-piedra" href="donaciones.html#formulario">Donar y elegir premio</a>' +
        '<a class="btn btn-fantasma" href="cuenta.html">Mi cuenta</a>';
    sesion.innerHTML =
      '<div class="aviso ok" role="status"><div><strong>Sesión activa.</strong> Has ingresado como ' +
      esc(user.nombre) + ' (' + esc(user.email) + ').</div></div>' +
      '<p><span class="badge-rol ' + (admin ? 'admin' : 'cliente') + '">' + (admin ? 'Admin' : 'Cliente') + '</span></p>' +
      '<div class="acciones" style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1rem">' +
      accesos +
      '<button type="button" class="btn btn-piedra" id="login-salir">Cerrar sesión</button>' +
      '</div>';
    const salir = sesion.querySelector('#login-salir');
    if (salir) {
      salir.addEventListener('click', () => {
        auth.logout();
        location.reload();
      });
    }
  }

  const actual = auth.getUser();
  if (actual) {
    mostrarSesion(actual);
    return;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(form).entries());
    if (botonEnviar) { botonEnviar.disabled = true; botonEnviar.dataset.texto = botonEnviar.textContent; botonEnviar.textContent = 'Procesando…'; }
    const resultado = modo === 'registrar' ? await auth.registrar(datos) : await auth.ingresar(datos);
    if (!resultado.ok) {
      mostrar('error', '<strong>No se pudo ' + (modo === 'registrar' ? 'registrar' : 'ingresar') + '.</strong> ' + esc(resultado.error));
      if (botonEnviar) { botonEnviar.disabled = false; botonEnviar.textContent = botonEnviar.dataset.texto || 'Ingresar'; }
      return;
    }
    if (window.MuseoUI && typeof window.MuseoUI.toast === 'function') {
      window.MuseoUI.toast((modo === 'registrar' ? 'Cuenta creada. ' : '') + 'Bienvenido, ' + resultado.user.nombre + '.', 'ok');
    }
    location.href = destino(resultado.user);
  });
})();
