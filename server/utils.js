'use strict';

const crypto = require('crypto');

function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function generarCodigo(prefijo) {
  const aleatorio = crypto.randomBytes(4).toString('hex').toUpperCase();
  return prefijo + '-' + aleatorio;
}

function validar(schema, datos) {
  const resultado = schema.safeParse(datos);
  if (resultado.success) return { datos: resultado.data, error: null };
  const detalles = resultado.error.issues.map((issue) => ({
    campo: issue.path.join('.') || 'general',
    mensaje: issue.message
  }));
  return { datos: null, error: { error: 'Revisa los datos enviados.', codigo: 'VALIDACION', detalles } };
}

function limpiarTexto(valor) {
  return String(valor == null ? '' : valor).replace(/\s+/g, ' ').trim();
}

function limitar(valor, defecto, maximo) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return defecto;
  return Math.min(Math.max(Math.trunc(numero), 1), maximo);
}

function correoNormalizado(valor) {
  return String(valor || '').trim().toLowerCase();
}

module.exports = {
  asyncHandler,
  generarCodigo,
  validar,
  limpiarTexto,
  limitar,
  correoNormalizado
};
