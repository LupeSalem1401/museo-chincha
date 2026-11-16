'use strict';

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const rutasPublicas = require('./routes/public');
const rutasAdmin = require('./routes/admin');

const app = express();

if (config.confiarProxy) app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (!config.origenesPermitidos.length) {
      if (!config.produccion) return callback(null, true);
      return callback(new Error('Origen no permitido por CORS'));
    }
    if (config.origenesPermitidos.includes(origin)) return callback(null, true);
    return callback(new Error('Origen no permitido por CORS'));
  },
  credentials: true
};
app.use(cors(corsOptions));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes. Intenta de nuevo en unos minutos.', codigo: 'RATE_LIMIT' }
});
app.use('/api', limiter);

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.json({ ok: true, nombre: 'Museo Chincha Milenaria API', entorno: config.entorno });
});

app.use('/api', rutasPublicas);
app.use('/api/admin', rutasAdmin);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.', codigo: 'NO_ENCONTRADO' });
});

app.use((err, req, res, next) => {
  if (err && err.message && err.message.includes('Origen no permitido')) {
    return res.status(403).json({ error: 'Origen no permitido por CORS.', codigo: 'CORS' });
  }
  if (config.produccion) {
    return res.status(500).json({ error: 'Error interno del servidor.', codigo: 'SERVIDOR' });
  }
  return res.status(500).json({ error: err.message || 'Error interno del servidor.', codigo: 'SERVIDOR' });
});

module.exports = app;
