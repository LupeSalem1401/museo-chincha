/* Sesión del museo con contraseña:
   - Registro e ingreso con correo y contraseña.
   - La contraseña se guarda como hash SHA-256 en localStorage (demo).
   - El correo administrador entra como "admin".
   No hay backend: la sesión se guarda en localStorage.
   Para producción conviene reemplazarlo por Supabase Auth. */
(function () {
  'use strict';

  const ADMIN_EMAIL = '2511130208@undc.edu.pe';
  const CLAVE = 'museo_sesion_v1';
  const CLAVE_CLIENTES = 'museo_clientes_v1';
  const CLAVE_REGISTROS = 'museo_registros_v1';
  const CLAVE_CANCELACIONES = 'museo_cancelaciones_aceptadas_v1';
  const CLAVE_CREDENCIALES = 'museo_credenciales_v1';
  const MIN_PASSWORD = 8;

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

  /* ===================== CLIENTES REGISTRADOS ===================== */

  function getClientes() {
    try {
      const crudo = JSON.parse(localStorage.getItem(CLAVE_CLIENTES) || '[]');
      return Array.isArray(crudo) ? crudo : [];
    } catch (error) {
      return [];
    }
  }

  function registrarCliente(user) {
    if (!user || !user.email || isAdmin(user)) return;
    try {
      const lista = getClientes();
      const email = normalizarEmail(user.email);
      const registro = {
        nombre: String(user.nombre || '').trim(),
        email: email,
        role: 'cliente',
        registradoEn: user.creadoEn || new Date().toISOString()
      };
      const indice = lista.findIndex((c) => normalizarEmail(c.email) === email);
      if (indice >= 0) lista[indice] = registro;
      else lista.push(registro);
      localStorage.setItem(CLAVE_CLIENTES, JSON.stringify(lista.slice(-300)));
    } catch (error) { /* almacenamiento no disponible */ }
  }

  /* ===================== REGISTROS DEL CLIENTE ===================== */

  function leerRegistros() {
    try {
      const crudo = JSON.parse(localStorage.getItem(CLAVE_REGISTROS) || '[]');
      return Array.isArray(crudo) ? crudo : [];
    } catch (error) {
      return [];
    }
  }

  function recordarRegistro(registro) {
    if (!registro) return;
    try {
      const lista = leerRegistros();
      const item = Object.assign({ guardadoEn: new Date().toISOString() }, registro);
      lista.unshift(item);
      localStorage.setItem(CLAVE_REGISTROS, JSON.stringify(lista.slice(0, 100)));
    } catch (error) { /* almacenamiento no disponible */ }
  }

  function limpiarRegistros() {
    try { localStorage.removeItem(CLAVE_REGISTROS); } catch (error) { /* nada */ }
  }

  function actualizarRegistro(codigo, cambios) {
    if (!codigo || !cambios) return;
    try {
      const lista = leerRegistros().map((r) => {
        if (String(r.codigo) !== String(codigo)) return r;
        return Object.assign({}, r, cambios);
      });
      localStorage.setItem(CLAVE_REGISTROS, JSON.stringify(lista));
    } catch (error) { /* almacenamiento no disponible */ }
  }

  function eliminarRegistro(codigo) {
    if (!codigo) return;
    try {
      const lista = leerRegistros().filter((r) => String(r.codigo) !== String(codigo));
      localStorage.setItem(CLAVE_REGISTROS, JSON.stringify(lista));
    } catch (error) { /* almacenamiento no disponible */ }
  }

  function leerCancelacionesAceptadas() {
    try {
      const crudo = JSON.parse(localStorage.getItem(CLAVE_CANCELACIONES) || '[]');
      return Array.isArray(crudo) ? crudo.map(String) : [];
    } catch (error) {
      return [];
    }
  }

  function aceptarCancelacion(codigo) {
    if (!codigo) return;
    try {
      const lista = leerCancelacionesAceptadas();
      if (lista.indexOf(String(codigo)) < 0) lista.push(String(codigo));
      localStorage.setItem(CLAVE_CANCELACIONES, JSON.stringify(lista.slice(-500)));
    } catch (error) { /* almacenamiento no disponible */ }
  }

  /* ===================== CONTRASEÑAS ===================== */

  function getCredenciales() {
    try {
      const crudo = JSON.parse(localStorage.getItem(CLAVE_CREDENCIALES) || '{}');
      return crudo && typeof crudo === 'object' && !Array.isArray(crudo) ? crudo : {};
    } catch (error) {
      return {};
    }
  }

  function getCredencial(email) {
    return getCredenciales()[normalizarEmail(email)] || null;
  }

  function guardarCredencial(email, hash, nombre) {
    try {
      const lista = getCredenciales();
      const previa = lista[normalizarEmail(email)] || {};
      lista[normalizarEmail(email)] = {
        hash: hash,
        nombre: String(nombre || previa.nombre || '').trim(),
        creadoEn: previa.creadoEn || new Date().toISOString()
      };
      localStorage.setItem(CLAVE_CREDENCIALES, JSON.stringify(lista));
    } catch (error) { /* almacenamiento no disponible */ }
  }

  async function hashPassword(password) {
    const texto = String(password || '');
    try {
      if (window.crypto && window.crypto.subtle && typeof window.TextEncoder === 'function') {
        const buffer = await window.crypto.subtle.digest('SHA-256', new window.TextEncoder().encode(texto));
        return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (error) { /* usa el respaldo simple */ }
    let hash = 0;
    for (let i = 0; i < texto.length; i++) {
      hash = ((hash << 5) - hash + texto.charCodeAt(i)) | 0;
    }
    return 'fb-' + (hash >>> 0).toString(16) + '-' + texto.length;
  }

  function passwordValida(password) {
    return passwordFuerte(password) === null;
  }

  /* Contraseña fuerte: mínimo 8 caracteres con minúscula, mayúscula,
     número y símbolo. Devuelve el motivo del error o null si es válida. */
  function passwordFuerte(password) {
    const texto = String(password || '');
    if (texto.length < MIN_PASSWORD) {
      return 'La contraseña debe tener al menos ' + MIN_PASSWORD + ' caracteres.';
    }
    if (!/[a-z]/.test(texto)) return 'La contraseña debe incluir al menos una letra minúscula.';
    if (!/[A-Z]/.test(texto)) return 'La contraseña debe incluir al menos una letra mayúscula.';
    if (!/[0-9]/.test(texto)) return 'La contraseña debe incluir al menos un número.';
    if (!/[^A-Za-z0-9]/.test(texto)) return 'La contraseña debe incluir al menos un símbolo (por ejemplo: ! @ # $).';
    return null;
  }

  async function registrarUsuarioSupabase(email, nombre, passwordHash) {
    const sb = window.MuseoSupabase;
    if (!sb || !sb.disponible()) {
      console.log('registrarUsuarioSupabase: Supabase no disponible');
      return { ok: true };
    }
    try {
      const cliente = sb.getCliente();
      if (!cliente) {
        console.log('registrarUsuarioSupabase: cliente null');
        return { ok: true };
      }
      console.log('registrarUsuarioSupabase: inserting user', email);
      const { error } = await cliente
        .from('usuarios')
        .insert({ email: email, nombre: nombre, password_hash: passwordHash, role: email === ADMIN_EMAIL ? 'admin' : 'cliente' });
      console.log('registrarUsuarioSupabase: result', { error });
      if (error) {
        if (/duplicate key|unique/i.test(String(error.message))) {
          if (email === ADMIN_EMAIL) {
            // Si la cuenta admin ya existe, se intenta actualizar su contraseña.
            // Si el permiso de Supabase lo impide, se continúa con el registro local
            // para que el administrador pueda ingresar con su nueva contraseña.
            const { error: updateError } = await cliente
              .from('usuarios')
              .update({ nombre: nombre, password_hash: passwordHash, role: 'admin' })
              .eq('email', email);
            if (updateError) console.warn('No se pudo actualizar la cuenta admin en Supabase:', updateError.message);
            return { ok: true };
          }
          return { ok: false, error: 'Ese correo ya está registrado en Supabase.' };
        }
        console.error('No se pudo registrar en Supabase:', error);
        return { ok: false, error: 'Error en Supabase: ' + error.message };
      }
      return { ok: true };
    } catch (error) {
      console.error('Error registrando en Supabase:', error);
      return { ok: false, error: 'Excepción: ' + error.message };
    }
  }

  async function verificarUsuarioSupabase(email, passwordHash) {
    const sb = window.MuseoSupabase;
    if (!sb || !sb.disponible()) return { ok: true, usuario: null }; // Si no hay Supabase, continuar solo local
    try {
      const cliente = sb.getCliente();
      if (!cliente) return { ok: true, usuario: null };
      const { data, error } = await cliente
        .from('usuarios')
        .select('email,nombre,password_hash,role,activo')
        .eq('email', email)
        .maybeSingle();
      if (error) {
        console.warn('Error verificando en Supabase:', error.message);
        return { ok: true, usuario: null };
      }
      if (!data) {
        return { ok: false, error: 'No existe una cuenta con ese correo en Supabase. Regístrate primero.' };
      }
      if (!data.activo) {
        return { ok: false, error: 'Esta cuenta está desactivada.' };
      }
      if (data.password_hash !== passwordHash) {
        return { ok: false, error: 'Contraseña incorrecta. Inténtalo de nuevo.' };
      }
      return { ok: true, usuario: { email: data.email, nombre: data.nombre, role: data.role } };
    } catch (error) {
      console.warn('Error verificando en Supabase:', error);
      return { ok: true, usuario: null };
    }
  }

  /* ===================== SESIÓN ===================== */

  function iniciarSesion(nombre, email, creadoEn) {
    const limpio = normalizarEmail(email);
    const nombreLimpio = String(nombre || '').trim() || limpio.split('@')[0] || 'Cliente';
    const user = {
      nombre: nombreLimpio,
      email: limpio,
      role: limpio === ADMIN_EMAIL ? 'admin' : 'cliente',
      creadoEn: creadoEn || new Date().toISOString()
    };
    guardar(user);
    registrarCliente(user);
    document.dispatchEvent(new CustomEvent('museo:sesion', { detail: user }));
    
    // Actualizar último acceso en Supabase
    if (window.MuseoSupabase && typeof window.MuseoSupabase.actualizarUltimoAcceso === 'function') {
      window.MuseoSupabase.actualizarUltimoAcceso(limpio).catch(() => {});
    }
    
    return { ok: true, user: user };
  }

  async function registrar(datos) {
    const nombre = String((datos && datos.nombre) || '').trim();
    const email = normalizarEmail(datos && datos.email);
    const password = String((datos && datos.password) || '');
    const confirmar = String((datos && datos.confirmar) || '');
    if (nombre.length < 2) return { ok: false, error: 'Escribe tu nombre (mínimo 2 letras).' };
    if (!emailValido(email)) return { ok: false, error: 'Escribe un correo válido.' };
    const fuerza = passwordFuerte(password);
    if (fuerza) return { ok: false, error: fuerza };
    if (password !== confirmar) return { ok: false, error: 'Las contraseñas no coinciden.' };
    if (getCredencial(email)) return { ok: false, error: 'Ese correo ya está registrado localmente. Inicia sesión con tu contraseña.' };
    
    const passwordHash = await hashPassword(password);
    
    // Registrar en Supabase
    const supabaseResult = await registrarUsuarioSupabase(email, nombre, passwordHash);
    if (!supabaseResult.ok) return supabaseResult;
    
    // Guardar localmente
    guardarCredencial(email, passwordHash, nombre);
    return iniciarSesion(nombre, email);
  }

  async function ingresar(datos) {
    const email = normalizarEmail(datos && datos.email);
    const password = String((datos && datos.password) || '');
    if (!emailValido(email)) return { ok: false, error: 'Escribe un correo válido.' };
    if (!password) return { ok: false, error: 'Escribe tu contraseña.' };

    const passwordHash = await hashPassword(password);
    const credencial = getCredencial(email);
    const cliente = getClientes().find((c) => normalizarEmail(c.email) === email);
    const esAdmin = email === ADMIN_EMAIL;

    // La credencial guardada en este navegador es la fuente de verdad: así el
    // acceso (sobre todo el del administrador) no se bloquea si Supabase
    // conserva un hash antiguo de la contraseña.
    if (credencial) {
      if (credencial.hash !== passwordHash) {
        return { ok: false, error: 'Contraseña incorrecta. Inténtalo de nuevo.' };
      }
      const nombreUsuario = credencial.nombre || (cliente ? cliente.nombre : '') || (esAdmin ? 'Equipo' : '');
      if (esAdmin) {
        // Mantener sincronizada la cuenta admin en Supabase sin bloquear el acceso.
        registrarUsuarioSupabase(email, nombreUsuario, passwordHash).catch(() => {});
      }
      return iniciarSesion(nombreUsuario, email, cliente ? cliente.registradoEn : null);
    }

    // Sin credencial local: verificar la cuenta en Supabase.
    const supabaseResult = await verificarUsuarioSupabase(email, passwordHash);
    if (!supabaseResult.ok) return supabaseResult;
    if (!supabaseResult.usuario) {
      return { ok: false, error: 'No existe una cuenta con ese correo en este navegador. Regístrate primero.' };
    }

    const nombreUsuario = supabaseResult.usuario.nombre || (cliente ? cliente.nombre : '');
    guardarCredencial(email, passwordHash, nombreUsuario);
    return iniciarSesion(nombreUsuario, email, cliente ? cliente.registradoEn : null);
  }

  function logout() {
    guardar(null);
    document.dispatchEvent(new CustomEvent('museo:sesion', { detail: null }));
  }

  async function eliminarAdminSupabase() {
    const sb = window.MuseoSupabase;
    if (!sb || typeof sb.disponible !== 'function' || !sb.disponible()) return;
    try {
      const cliente = sb.getCliente();
      if (!cliente) return;
      const { error } = await cliente.from('usuarios').delete().eq('email', ADMIN_EMAIL);
      if (error) console.warn('No se pudo borrar la cuenta admin en Supabase:', error.message);
    } catch (error) {
      console.warn('No se pudo borrar la cuenta admin en Supabase:', error);
    }
  }

  /* Borra todas las cuentas y datos ingresados en este navegador.
     Se usa al abrir el índice para dejar el registro limpio; también
     elimina la cuenta admin de Supabase para que pueda registrar una
     contraseña nueva. */
  function resetCuentas() {
    [CLAVE, CLAVE_CLIENTES, CLAVE_REGISTROS, CLAVE_CANCELACIONES, CLAVE_CREDENCIALES].forEach(function (clave) {
      try { localStorage.removeItem(clave); } catch (error) { /* almacenamiento no disponible */ }
    });
    document.dispatchEvent(new CustomEvent('museo:sesion', { detail: null }));
    eliminarAdminSupabase();
  }

  function destinoActual() {
    return (location.pathname.split('/').pop() || 'indice.html') + location.search + location.hash;
  }

  function requireAdmin() {
    const user = getUser();
    if (!user || !isAdmin(user)) {
      location.replace('login.html?redirect=' + encodeURIComponent(destinoActual()));
      return null;
    }
    return user;
  }

  function requireCliente() {
    const user = getUser();
    if (!user) {
      location.replace('login.html?redirect=' + encodeURIComponent(destinoActual()));
      return null;
    }
    return user;
  }

  /* ===================== NAVEGACIÓN ===================== */

  function renderNav() {
    const menu = document.querySelector('.nav-inner .menu');
    if (!menu) return;

    const anterior = menu.querySelector('#nav-usuario');
    if (anterior) anterior.remove();

    const user = getUser();
    const caja = document.createElement('div');
    caja.id = 'nav-usuario';
    caja.className = 'nav-usuario';

    if (user) {
      const admin = isAdmin(user);
      const rol = admin ? 'Admin' : 'Cliente';
      const panel = admin
        ? '<a href="admin.html">Panel admin</a>'
        : '<a href="cuenta.html">Mi cuenta</a>';
      caja.innerHTML =
        '<span class="usuario-nombre">' + esc(user.nombre) + '</span>' +
        '<span class="badge-rol ' + (admin ? 'admin' : 'cliente') + '">' + rol + '</span>' +
        panel +
        '<button type="button" class="btn-salir">Salir</button>';
      const salir = caja.querySelector('.btn-salir');
      if (salir) {
        salir.addEventListener('click', () => {
          logout();
          location.href = 'indice.html';
        });
      }
    } else {
      caja.innerHTML = '<a class="nav-login" href="login.html">Iniciar sesión</a>';
    }

    menu.appendChild(caja);
  }

  document.addEventListener('DOMContentLoaded', renderNav);

  window.MuseoAuth = {
    ADMIN_EMAIL: ADMIN_EMAIL,
    MIN_PASSWORD: MIN_PASSWORD,
    getUser: getUser,
    registrar: registrar,
    ingresar: ingresar,
    logout: logout,
    resetCuentas: resetCuentas,
    eliminarAdminSupabase: eliminarAdminSupabase,
    isAdmin: isAdmin,
    requireAdmin: requireAdmin,
    requireCliente: requireCliente,
    emailValido: emailValido,
    normalizarEmail: normalizarEmail,
    getClientes: getClientes,
    registrarCliente: registrarCliente,
    getCredencial: getCredencial,
    passwordValida: passwordValida,
    passwordFuerte: passwordFuerte,
    leerRegistros: leerRegistros,
    recordarRegistro: recordarRegistro,
    actualizarRegistro: actualizarRegistro,
    eliminarRegistro: eliminarRegistro,
    leerCancelacionesAceptadas: leerCancelacionesAceptadas,
    aceptarCancelacion: aceptarCancelacion,
    limpiarRegistros: limpiarRegistros,
    renderNav: renderNav,
    registrarUsuarioSupabase: registrarUsuarioSupabase,
    verificarUsuarioSupabase: verificarUsuarioSupabase
  };
})();
