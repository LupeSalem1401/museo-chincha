'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const prisma = require('../db');
const { asyncHandler, generarCodigo, validar, limpiarTexto, limitar, correoNormalizado } = require('../utils');
const { opinionSchema, reservaSchema, pedidoSchema, colaboracionSchema, intentoSchema } = require('../validators');
const { Decimal } = require('@prisma/client/runtime/library');

const router = express.Router();

const limitarFormulario = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados envíos desde esta IP. Intenta de nuevo más tarde.', codigo: 'RATE_LIMIT_FORM' }
});

const limitarIntento = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiados intentos. Intenta de nuevo en unos minutos.', codigo: 'RATE_LIMIT_QUIZ' }
});

router.get('/salud', (req, res) => {
  res.json({ ok: true, modo: 'api' });
});

router.get('/opiniones', asyncHandler(async (req, res) => {
  const limite = limitar(req.query.limit, 8, 20);
  const items = await prisma.opinion.findMany({
    where: { estado: 'APROBADA' },
    orderBy: { creadaEn: 'desc' },
    take: limite,
    select: {
      id: true,
      nombre: true,
      comentario: true,
      valoracion: true,
      creadaEn: true
    }
  });
  res.json({ items });
}));

router.post('/opiniones', limitarFormulario, asyncHandler(async (req, res) => {
  if (req.body && req.body.sitio_web) return res.status(400).json({ error: 'Solicitud inválida.', codigo: 'INVALIDO' });
  const { datos, error } = validar(opinionSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const opinion = await prisma.opinion.create({
    data: {
      nombre: datos.nombre ? limpiarTexto(datos.nombre) : null,
      email: datos.email ? correoNormalizado(datos.email) : null,
      comentario: limpiarTexto(datos.comentario),
      valoracion: datos.valoracion == null ? null : Number(datos.valoracion),
      estado: 'PENDIENTE'
    }
  });
  res.status(201).json({ ok: true, id: opinion.id, estado: 'PENDIENTE', mensaje: 'Opinión recibida. Quedará pendiente de moderación.' });
}));

router.get('/talleres', asyncHandler(async (req, res) => {
  const items = await prisma.taller.findMany({
    where: { activo: true },
    orderBy: { id: 'asc' }
  });
  res.json({ items });
}));

router.post('/reservas', limitarFormulario, asyncHandler(async (req, res) => {
  const { datos, error } = validar(reservaSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const taller = await prisma.taller.findUnique({ where: { id: datos.tallerSlug } });
  if (!taller || !taller.activo) return res.status(404).json({ error: 'El taller no está disponible.', codigo: 'NO_ENCONTRADO' });
  const reserva = await prisma.reserva.create({
    data: {
      codigo: generarCodigo('RES'),
      tallerId: taller.id,
      nombre: limpiarTexto(datos.nombre),
      email: correoNormalizado(datos.email),
      telefono: limpiarTexto(datos.telefono),
      cantidad: Number(datos.cantidad || 1),
      notas: datos.notas ? limpiarTexto(datos.notas) : null,
      estado: 'PENDIENTE'
    }
  });
  res.status(201).json({ ok: true, codigo: reserva.codigo, estado: reserva.estado });
}));

router.get('/productos', asyncHandler(async (req, res) => {
  const items = await prisma.producto.findMany({
    where: { activo: true },
    orderBy: { id: 'asc' }
  });
  res.json({ items });
}));

router.post('/pedidos', limitarFormulario, asyncHandler(async (req, res) => {
  const { datos, error } = validar(pedidoSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const slugs = datos.items.map((i) => i.productoSlug);
  const productos = await prisma.producto.findMany({ where: { id: { in: slugs }, activo: true } });
  if (productos.length !== slugs.length) return res.status(400).json({ error: 'Hay productos no disponibles en el carrito.', codigo: 'PRODUCTO_INVALIDO' });
  const mapa = new Map(productos.map((p) => [p.id, p]));
  const pedido = await prisma.$transaction(async (tx) => {
    const creado = await tx.pedido.create({
      data: {
        codigo: generarCodigo('PED'),
        nombre: limpiarTexto(datos.nombre),
        email: correoNormalizado(datos.email),
        telefono: limpiarTexto(datos.telefono),
        notas: datos.notas ? limpiarTexto(datos.notas) : null,
        estado: 'PENDIENTE'
      }
    });
    for (const item of datos.items) {
      const prod = mapa.get(item.productoSlug);
      await tx.pedidoItem.create({
        data: {
          pedidoId: creado.id,
          productoId: prod.id,
          cantidad: Number(item.cantidad),
          precioUnitario: prod.precio
        }
      });
    }
    return creado;
  });
  res.status(201).json({ ok: true, codigo: pedido.codigo, estado: pedido.estado });
}));

router.get('/proyectos', asyncHandler(async (req, res) => {
  const items = await prisma.proyecto.findMany({ where: { activo: true }, orderBy: { id: 'asc' } });
  res.json({ items });
}));

router.post('/proyectos/:id/interes', limitarFormulario, asyncHandler(async (req, res) => {
  const { datos, error } = validar(colaboracionSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const proyecto = await prisma.proyecto.findUnique({ where: { id: req.params.id } });
  if (!proyecto || !proyecto.activo) return res.status(404).json({ error: 'El proyecto no está disponible.', codigo: 'NO_ENCONTRADO' });
  const colaboracion = await prisma.colaboracion.create({
    data: {
      proyectoId: proyecto.id,
      nombre: limpiarTexto(datos.nombre),
      email: correoNormalizado(datos.email),
      mensaje: limpiarTexto(datos.mensaje),
      estado: 'NUEVA'
    }
  });
  res.status(201).json({ ok: true, id: colaboracion.id, estado: colaboracion.estado });
}));

router.get('/preguntas', asyncHandler(async (req, res) => {
  const limite = limitar(req.query.limit, 12, 20);
  const cultura = req.query.cultura ? String(req.query.cultura).trim() : null;
  const dificultad = req.query.dificultad ? String(req.query.dificultad).trim().toUpperCase() : null;
  const where = { activa: true };
  if (cultura) where.cultura = cultura;
  if (dificultad === 'FACIL' || dificultad === 'MEDIA' || dificultad === 'DIFICIL') where.dificultad = dificultad;
  const preguntas = await prisma.pregunta.findMany({
    where,
    take: limite * 3,
    include: { opciones: { orderBy: { orden: 'asc' } } }
  });
  const seleccionadas = preguntas.sort(() => Math.random() - 0.5).slice(0, limite);
  const items = seleccionadas.map((p) => ({
    id: p.id,
    enunciado: p.enunciado,
    cultura: p.cultura,
    dificultad: p.dificultad.toLowerCase(),
    opciones: p.opciones.map((o) => ({ id: o.id, texto: o.texto }))
  }));
  res.json({ items });
}));

router.post('/preguntas/:id/responder', asyncHandler(async (req, res) => {
  const pregunta = await prisma.pregunta.findUnique({
    where: { id: req.params.id },
    include: { opciones: true }
  });
  if (!pregunta || !pregunta.activa) return res.status(404).json({ error: 'Pregunta no disponible.', codigo: 'NO_ENCONTRADO' });
  const opcionId = req.body && req.body.opcionId ? String(req.body.opcionId).trim() : '';
  const opcion = pregunta.opciones.find((o) => o.id === opcionId);
  if (!opcion) return res.status(400).json({ error: 'Opción inválida.', codigo: 'VALIDACION' });
  const correcta = pregunta.opciones.find((o) => o.esCorrecta);
  res.json({ correcta: Boolean(opcion.esCorrecta), opcionCorrectaId: correcta ? correcta.id : null, explicacion: pregunta.explicacion });
}));

router.post('/intentos', limitarIntento, asyncHandler(async (req, res) => {
  const { datos, error } = validar(intentoSchema, req.body || {});
  if (error) return res.status(400).json(error);
  let correctas = 0;
  const respuestas = [];
  for (const r of datos.respuestas) {
    const pregunta = await prisma.pregunta.findUnique({ where: { id: r.preguntaId }, include: { opciones: true } });
    if (!pregunta) continue;
    const opcion = pregunta.opciones.find((o) => o.id === r.opcionId);
    if (!opcion) continue;
    const esCorrecta = Boolean(opcion.esCorrecta);
    if (esCorrecta) correctas++;
    respuestas.push({ preguntaId: pregunta.id, opcionId: opcion.id, correcta: esCorrecta });
  }
  if (!respuestas.length) return res.status(400).json({ error: 'No hay respuestas válidas para registrar.', codigo: 'VALIDACION' });
  const intento = await prisma.intento.create({
    data: {
      puntaje: correctas,
      total: respuestas.length,
      respuestas: { create: respuestas }
    }
  });
  res.status(201).json({ ok: true, id: intento.id, puntaje: correctas, total: respuestas.length });
}));

router.post('/asistente', asyncHandler(async (req, res) => {
  const pregunta = limpiarTexto(req.body && req.body.pregunta ? req.body.pregunta : '');
  if (!pregunta) return res.status(400).json({ error: 'Escribe una pregunta.', codigo: 'VALIDACION' });
  res.json({
    modo: 'local',
    respuesta: 'El asistente local ya está disponible en el sitio. Con el backend puedes extenderlo con un proveedor de IA, pero no hay credenciales configuradas. Usa las secciones Salas, Línea de tiempo, Mapa o Juego para respuestas seguras basadas en el contenido revisado.',
    enlaces: [
      { nombre: 'Salas', href: 'indice.html#salas' },
      { nombre: 'Línea de tiempo', href: 'linea-tiempo.html' },
      { nombre: 'Mapa', href: 'mapa.html' },
      { nombre: 'Jugar', href: 'juego.html' }
    ]
  });
}));

module.exports = router;
