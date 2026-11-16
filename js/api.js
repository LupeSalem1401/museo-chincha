/* Cliente compartido del museo: API opcional, avisos y utilidades de UI.
   Nunca contiene credenciales. Si no hay API configurada, cada módulo
   debe indicar claramente que trabaja en modo local. */
(function () {
  'use strict';

  const config = window.MUSEO_CONFIG || {};
  const API_URL = (config.apiUrl || '').replace(/\/$/, '');
  const CLAVE_CARRITO = 'museo-carrito-v1';

  class ApiError extends Error {
    constructor(mensaje, estado, codigo) {
      super(mensaje);
      this.name = 'ApiError';
      this.estado = estado || 0;
      this.codigo = codigo || 'ERROR_API';
    }
  }

  function tieneApi() {
    return Boolean(API_URL);
  }

  async function pedir(ruta, opciones) {
    if (!tieneApi()) throw new ApiError('La API no está configurada. El museo está en modo local.', 0, 'SIN_API');
    const opcionesFinales = Object.assign({
      credentials: 'include',
      headers: { 'Accept': 'application/json' }
    }, opciones || {});

    if (opcionesFinales.body && !(opcionesFinales.body instanceof FormData)) {
      opcionesFinales.headers = Object.assign({ 'Content-Type': 'application/json' }, opcionesFinales.headers || {});
      if (typeof opcionesFinales.body !== 'string') opcionesFinales.body = JSON.stringify(opcionesFinales.body);
    }

    let respuesta;
    try {
      respuesta = await fetch(API_URL + ruta, opcionesFinales);
    } catch (error) {
      throw new ApiError('No se pudo conectar con el servidor del museo. Revisa tu conexión o la configuración de la API.', 0, 'SIN_CONEXION');
    }

    const tipo = respuesta.headers.get('content-type') || '';
    const datos = tipo.includes('application/json') ? await respuesta.json().catch(() => null) : null;

    if (!respuesta.ok) {
      const mensaje = (datos && (datos.error || datos.mensaje)) || 'El servidor no pudo completar la solicitud.';
      throw new ApiError(mensaje, respuesta.status, (datos && datos.codigo) || 'ERROR_API');
    }
    return datos;
  }

  function escapar(valor) {
    return String(valor == null ? '' : valor)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalizar(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function debounce(fn, espera) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(null, args), espera || 220);
    };
  }

  function toast(mensaje, tipo) {
    let pila = document.querySelector('.toast-stack');
    if (!pila) {
      pila = document.createElement('div');
      pila.className = 'toast-stack';
      pila.setAttribute('aria-live', 'polite');
      document.body.appendChild(pila);
    }
    const el = document.createElement('div');
    el.className = 'toast ' + (tipo || '');
    el.textContent = mensaje;
    pila.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(() => el.remove(), 300);
    }, 4200);
  }

  const carrito = {
    leer() {
      try {
        const crudo = localStorage.getItem(CLAVE_CARRITO);
        const datos = crudo ? JSON.parse(crudo) : [];
        return Array.isArray(datos) ? datos : [];
      } catch (error) {
        return [];
      }
    },
    guardar(items) {
      const limpio = (items || []).filter((i) => i && i.id && i.cantidad > 0);
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(limpio));
      document.dispatchEvent(new CustomEvent('carrito:cambio', { detail: limpio }));
      return limpio;
    },
    agregar(id, cantidad) {
      const items = carrito.leer();
      const existente = items.find((i) => i.id === id);
      if (existente) existente.cantidad += cantidad || 1;
      else items.push({ id: id, cantidad: cantidad || 1 });
      return carrito.guardar(items);
    },
    cambiar(id, cantidad) {
      const items = carrito.leer();
      const item = items.find((i) => i.id === id);
      if (!item) return items;
      item.cantidad = Math.max(0, cantidad);
      return carrito.guardar(items);
    },
    quitar(id) {
      return carrito.guardar(carrito.leer().filter((i) => i.id !== id));
    },
    vaciar() {
      return carrito.guardar([]);
    }
  };

  function estado(mensaje, tipo) {
    return '<div class="aviso ' + escapar(tipo || 'info') + '" role="status">' + escapar(mensaje) + '</div>';
  }

  function fechaLegible(valor) {
    if (!valor) return 'Por confirmar';
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return String(valor);
    return fecha.toLocaleDateString('es-PE', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  window.MuseoAPI = { tieneApi: tieneApi, pedir: pedir, ApiError: ApiError, url: API_URL };
  window.MuseoUI = { escapar: escapar, normalizar: normalizar, debounce: debounce, toast: toast, estado: estado, fechaLegible: fechaLegible };
  window.MuseoCarrito = carrito;
})();
