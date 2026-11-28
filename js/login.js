(function () {
  'use strict';

  const auth = window.MuseoAuth;
  const form = document.querySelector('#form-login');
  const aviso = document.querySelector('#login-aviso');
  const sesion = document.querySelector('#login-sesion');
  if (!auth || !form) return;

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
      return redirect;
    }
    return user && user.role === 'admin' ? 'admin.html' : 'index.html';
  }

  function mostrarSesion(user) {
    if (!sesion) return;
    form.hidden = true;
    sesion.hidden = false;
    const admin = auth.isAdmin(user);
    sesion.innerHTML =
      '<div class="aviso ok" role="status"><div><strong>Sesión activa.</strong> Has ingresado como ' +
      esc(user.nombre) + ' (' + esc(user.email) + ').</div></div>' +
      '<p><span class="badge-rol ' + (admin ? 'admin' : 'cliente') + '">' + (admin ? 'Admin' : 'Cliente') + '</span></p>' +
      '<div class="acciones" style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1rem">' +
      (admin
        ? '<a class="btn btn-oro" href="admin.html">Ir al panel admin</a>'
        : '<a class="btn btn-oro" href="index.html">Volver al museo</a>') +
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

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(form).entries());
    const resultado = auth.login(datos.nombre, datos.email);
    if (!resultado.ok) {
      mostrar('error', '<strong>No se pudo ingresar.</strong> ' + esc(resultado.error));
      return;
    }
    if (window.MuseoUI && typeof window.MuseoUI.toast === 'function') {
      window.MuseoUI.toast('Bienvenido, ' + resultado.user.nombre + '.', 'ok');
    }
    location.href = destino(resultado.user);
  });
})();
