'use strict';

require('dotenv').config();

const produccion = process.env.NODE_ENV === 'production';
const secreto = process.env.SESSION_SECRET || '';

if (secreto.length < 32) {
  throw new Error('SESSION_SECRET debe existir y tener al menos 32 caracteres. Revisa .env.example.');
}

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL no está definida. Configura PostgreSQL y revisa .env.example.');
}

const origenes = String(process.env.CORS_ORIGINS || '')
  .split(',')
  .map((valor) => valor.trim().replace(/\/$/, ''))
  .filter(Boolean);

module.exports = {
  entorno: process.env.NODE_ENV || 'development',
  produccion,
  puerto: Number(process.env.PORT || 3000),
  databaseUrl: process.env.DATABASE_URL,
  secretoSesion: secreto,
  cookieNombre: process.env.ADMIN_COOKIE_NAME || 'museo_admin',
  cookieSegura: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : produccion,
  horasSesion: Math.min(Math.max(Number(process.env.SESSION_HOURS || 8), 1), 24),
  origenesPermitidos: origenes,
  confiarProxy: process.env.TRUST_PROXY === 'true'
};
