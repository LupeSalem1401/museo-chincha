/* Al aparecer el índice se reinicia el registro de cuentas:
   - Borra la sesión, los clientes, las credenciales y los registros locales.
   - Borra la cuenta administrador de Supabase para que pueda registrar
     una contraseña nueva la próxima vez. */
(function () {
  'use strict';
  if (window.MuseoAuth && typeof window.MuseoAuth.resetCuentas === 'function') {
    window.MuseoAuth.resetCuentas();
  }
})();
