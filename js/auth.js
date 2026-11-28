/* Sesión simple del museo (similar a CINEASTRA):
   - Cualquier correo válido entra como "cliente".
   - El correo administrador entra como "admin".
   No hay contraseña ni backend: la sesión se guarda en localStorage.
   Para producción conviene reemplazarlo por Supabase Auth. */
(function () {
  'use strict';

  const ADMIN_EMAIL = '2511130208@undc.edu.pe';
  const CLAVE = 'museo_sesion_v1';

  function normalizarEmail(valor) {
    return String(valor || '').trim().toLowerCase();
  }

  function emailValido(valor) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizarEmail(valor));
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

  function getUser() {
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (!crudo) return null;
      const datos = JSON.parse(crudo);
      if (!datos || !datos.email) return null;
      return datos;
    } catch (error) {
      return null;
    }
  }

  function guardar(user) {
    try {
      if (user) localStorage.setItem(CLAVE, JSON.stringify(user));
      else localStorage.removeItem(CLAVE);
    } catch (error) { /* almacenamiento no disponible */ }
  }

  function isAdmin(user) {
    const actual = user || getUser();
    return Boolean(actual) && normalizarEmail(actual.email) === ADMIN_EMAIL;
  }

  function login(nombre, email) {
    const limpio = normalizarEmail(email);
    if (!emailValido(limpio)) return { ok: false, error: 'Escribe un correo válido.' };
    const nombreLimpio = String(nombre || '').trim();
    if (nombreLimpio.length < 2) return { ok: false, error: 'Escribe tu nombre.' };
    const user = {
      nombre: nombreLimpio,
      email: limpio,
      role: limpio === ADMIN_EMAIL ? 'admin' : 'cliente',
      creadoEn: new Date().toISOString()
    };
    guardar(user);
    document.dispatchEvent(new CustomEvent('museo:sesion', { detail: user }));
    return { ok: true, user: user };
  }

  function logout() {
    guardar(null);
    document.dispatchEvent(new CustomEvent('museo:sesion', { detail: null }));
  }

  function requireAdmin() {
    const user = getUser();
    if (!user || !isAdmin(user)) {
      const destino = (location.pathname.split('/').pop() || 'admin.html') + location.search;
      location.replace('login.html?redirect=' + encodeURIComponent(destino));
      return null;
    }
    return user;
  }

  function requireCliente() {
    const user = getUser();
    if (!user) {
      const destino = (location.pathname.split('/').pop() || 'index.html') + location.search;
      location.replace('login.html?redirect=' + encodeURIComponent(destino));
      return null;
    }
    return user;
  }

  function renderNav() {
    const menu = document.querySelector('.nav-inner .menu');
    const navInner = document.querySelector('.nav-inner');
    const contenedor = menu || navInner;
    if (!contenedor || contenedor.querySelector('#nav-usuario')) return;

    const user = getUser();
    const caja = document.createElement('div');
    caja.id = 'nav-usuario';
    caja.className = 'nav-usuario';

    if (user) {
      const rol = isAdmin(user) ? 'Admin' : 'Cliente';
      const panel = isAdmin(user)
        ? '<a href="admin.html">Panel admin</a>'
        : '<a href="index.html">Museo</a>';
      caja.innerHTML =
        '<span class="usuario-nombre">' + esc(user.nombre) + '</span>' +
        '<span class="badge-rol ' + (isAdmin(user) ? 'admin' : 'cliente') + '">' + rol + '</span>' +
        panel +
        '<button type="button" class="btn-salir">Salir</button>';
      const salir = caja.querySelector('.btn-salir');
      if (salir) {
        salir.addEventListener('click', () => {
          logout();
          location.href = 'index.html';
        });
      }
    } else {
      caja.innerHTML = '<a href="login.html">Ingresar</a>';
    }

    contenedor.appendChild(caja);
  }

  document.addEventListener('DOMContentLoaded', renderNav);

  window.MuseoAuth = {
    ADMIN_EMAIL: ADMIN_EMAIL,
    getUser: getUser,
    login: login,
    logout: logout,
    isAdmin: isAdmin,
    requireAdmin: requireAdmin,
    requireCliente: requireCliente,
    emailValido: emailValido,
    normalizarEmail: normalizarEmail,
    renderNav: renderNav
  };
})();
