/* Configuración pública del frontend. No coloques secretos aquí.
   - Déjalo vacío para usar el modo local del museo (sin servidor).
   - En desarrollo con el backend Express, usa '/api'.
   - En GitHub Pages, escribe la URL pública de tu API, por ejemplo:
     window.MUSEO_CONFIG = { apiUrl: 'https://tu-api.example.com/api' };
*/
window.MUSEO_CONFIG = {
  apiUrl: '',
  nombreSitio: 'HA · Chincha Milenaria',

  /* Supabase (formularios de donación y participación).
     Copia la URL del proyecto y la anon/public key desde
     Supabase > Project Settings > API. La anon key es pública.
     Si se dejan vacías, los formularios funcionan en modo local. */
  supabaseUrl: 'https://uhpswvphixnjihueevsb.supabase.co',
  supabaseAnonKey: 'sb_publishable_FmsgyM6hX1MP-yJSxE3Phg_RQAbQXzq'
};
