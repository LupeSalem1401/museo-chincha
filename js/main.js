// Menú móvil + donaciones con recompensas por nivel (Chincha)
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.querySelector('.btn-hamburguesa');
  const menu = document.querySelector('.menu');
  if (btn && menu) btn.addEventListener('click', () => menu.classList.toggle('abierto'));

  // --- Donaciones: monto -> impacto + recompensas desbloqueadas ---
  const monto = document.querySelector('#monto');
  const equiv = document.querySelector('#equivalencia');
  const lista = document.querySelectorAll('#lista-recompensas .recompensa');
  const contador = document.querySelector('#contador');
  const btnMonto = document.querySelector('#btn-monto');

  if (monto && equiv) {
    const actualizar = () => {
      const v = Number(monto.value) || 0;

      // Texto de impacto adaptado a Chincha (S/)
      let txt = 'Escribe un monto para ver tu impacto en La Centinela.';
      if (v >= 350) txt = `Con S/ ${v} techas ~${(v/90).toFixed(1)} m² de La Centinela. ¡Nivel Curaca! 👑`;
      else if (v >= 200) txt = `Con S/ ${v} financias ~${Math.floor(v/15)} horas de restauración de adobe. ¡Nivel Mercader! ⛵`;
      else if (v >= 90) txt = `Con S/ ${v} pagas 1 m² de techo + visita guiada. ¡Nivel Guardián! 🏺`;
      else if (v >= 50) txt = `Con S/ ${v} señalizas senderos en Tambo de Mora. ¡Nivel Tejedor! 🧵`;
      else if (v >= 20) txt = `Con S/ ${v} techas ${Math.floor(v/10)} adobes. ¡Nivel Chasqui! 📜`;
      else if (v > 0) txt = `Te faltan S/ ${20 - v} para la primera recompensa (Chasqui).`;
      equiv.textContent = txt;

      // Enciende/apaga recompensas según data-min
      let n = 0;
      lista.forEach((el) => {
        const min = Number(el.dataset.min) || 0;
        const ok = v >= min;
        el.classList.toggle('desbloqueada', ok);
        if (ok) n++;
      });
      if (contador) contador.textContent = n;
      if (btnMonto) btnMonto.textContent = `S/ ${v || 0}`;
    };
    monto.addEventListener('input', actualizar);
    actualizar();
  }

  // Botones rápidos S/20, S/50... y tarjetas "Elegir"
  document.querySelectorAll('[data-monto]').forEach((b) => {
    b.addEventListener('click', (e) => {
      const v = b.getAttribute('data-monto');
      if (monto && v) {
        monto.value = v;
        monto.dispatchEvent(new Event('input'));
        document.querySelector('#formulario')?.scrollIntoView({ behavior: 'smooth' });
      }
      // Si es enlace "Elegir", deja que el href navegue (no preventDefault)
    });
  });

  // Formulario demo (los formularios conectados a Supabase llevan data-supabase)
  const form = document.querySelector('#form-donacion');
  if (form && !form.dataset.supabase) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.querySelector('#mensaje-gracias');
      if (msg) {
        const nivel = [...lista].filter((el) => el.classList.contains('desbloqueada')).pop();
        const extra = nivel ? ` Nivel alcanzado: ${nivel.querySelector('strong')?.textContent}.` : '';
        msg.innerHTML = `¡Gracias, mecenas de Chincha! Demo registrado.${extra} <a href="indice.html" style="color:#ffe9a8">Volver al índice →</a>`;
        msg.hidden = false;
        msg.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  const y = document.querySelector('#anio');
  if (y) y.textContent = new Date().getFullYear();
});
