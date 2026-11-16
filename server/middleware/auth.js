'use strict';

const jwt = require('jsonwebtoken');
const config = require('../config');
const prisma = require('../db');

function leerToken(req) {
  const nombre = config.cookieNombre;
  if (req.cookies && req.cookies[nombre]) return req.cookies[nombre];
  const cabecera = req.headers.authorization || '';
  if (cabecera.startsWith('Bearer ')) return cabecera.slice(7);
  return null;
}

function crearSesion(usuario) {
  const token = jwt.sign(
    { sub: usuario.id, email: usuario.email, rol: 'admin' },
    config.secretoSesion,
    { expiresIn: config.horasSesion + 'h' }
  );
  return token;
}

function opcionesCookie() {
  return {
    httpOnly: true,
    secure: config.cookieSegura,
    sameSite: config.cookieSegura ? 'none' : 'lax',
    path: '/',
    maxAge: config.horasSesion * 60 * 60 * 1000
  };
}

async function requiereAdmin(req, res, next) {
  const token = leerToken(req);
  if (!token) return res.status(401).json({ error: 'Sesión requerida.', codigo: 'SIN_SESION' });
  try {
    const payload = jwt.verify(token, config.secretoSesion);
    const usuario = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, nombre: true, email: true, activo: true }
    });
    if (!usuario || !usuario.activo) {
      return res.status(401).json({ error: 'Sesión inválida o deshabilitada.', codigo: 'SESION_INVALIDA' });
    }
    req.admin = usuario;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Sesión inválida.', codigo: 'SESION_INVALIDA' });
  }
}

module.exports = {
  crearSesion,
  opcionesCookie,
  requiereAdmin,
  leerToken
};
