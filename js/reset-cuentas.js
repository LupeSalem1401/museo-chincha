/* Reinicio manual del registro de cuentas.
   Ya NO se ejecuta automáticamente al abrir el índice: eso borraba la sesión
   y la contraseña del administrador en cada visita.
   Para reiniciar a propósito, abre la página con ?reset=cuentas en la URL. */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  if (params.get('reset') !== 'cuentas') return;
  if (window.MuseoAuth && typeof window.MuseoAuth.resetCuentas === 'function') {
    window.MuseoAuth.resetCuentas();
  }
})();
