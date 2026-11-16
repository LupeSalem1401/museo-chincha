'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const prisma = require('../db');
const config = require('../config');
const { asyncHandler, validar, limpiarTexto, limitar } = require('../utils');
const { loginSchema, estadoSchema } = require('../validators');
const { crearSesion, opcionesCookie, requiereAdmin } = require('../middleware/auth');

const router = express.Router();

router.post('/login', asyncHandler(async (req, res) => {
  const { datos, error } = validar(loginSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const admin = await prisma.admin.findUnique({ where: { email: datos.email.trim().toLowerCase() } });
  if (!admin || !admin.activo) return res.status(401).json({ error: 'Credenciales incorrectas.', codigo: 'LOGIN' });
  const valido = await bcrypt.compare(datos.password, admin.passwordHash);
  if (!valido) return res.status(401).json({ error: 'Credenciales incorrectas.', codigo: 'LOGIN' });
  const token = crearSesion(admin);
  res.cookie(config.cookieNombre, token, opcionesCookie());
  res.json({ ok: true, usuario: { id: admin.id, nombre: admin.nombre, email: admin.email } });
}));

router.post('/logout', asyncHandler(async (req, res) => {
  res.clearCookie(config.cookieNombre, { path: '/', sameSite: config.cookieSegura ? 'none' : 'lax', secure: config.cookieSegura, httpOnly: true });
  res.json({ ok: true });
}));

router.get('/sesion', requiereAdmin, asyncHandler(async (req, res) => {
  res.json({ usuario: req.admin });
}));

router.get('/resumen', requiereAdmin, asyncHandler(async (req, res) => {
  const [opiniones, reservas, pedidos, colaboraciones] = await Promise.all([
    prisma.opinion.count({ where: { estado: 'PENDIENTE' } }),
    prisma.reserva.count({ where: { estado: 'PENDIENTE' } }),
    prisma.pedido.count({ where: { estado: 'PENDIENTE' } }),
    prisma.colaboracion.count({ where: { estado: 'NUEVA' } })
  ]);
  res.json({ pendientes: { opiniones, reservas, pedidos, colaboraciones } });
}));

router.get('/opiniones', requiereAdmin, asyncHandler(async (req, res) => {
  const limite = limitar(req.query.limit, 30, 80);
  const where = {};
  if (req.query.estado) {
    const e = String(req.query.estado).toUpperCase();
    if (e === 'PENDIENTE' || e === 'APROBADA' || e === 'RECHAZADA') where.estado = e;
  }
  const items = await prisma.opinion.findMany({ where, orderBy: { creadaEn: 'desc' }, take: limite });
  res.json({ items });
}));

router.patch('/opiniones/:id', requiereAdmin, asyncHandler(async (req, res) => {
  const { datos, error } = validar(estadoSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const e = String(datos.estado).toUpperCase();
  if (e !== 'APROBADA' && e !== 'RECHAZADA') return res.status(400).json({ error: 'Estado inválido.', codigo: 'VALIDACION' });
  const opinion = await prisma.opinion.update({
    where: { id: req.params.id },
    data: { estado: e, moderadaEn: new Date() }
  });
  res.json({ ok: true, id: opinion.id, estado: opinion.estado });
}));

router.get('/reservas', requiereAdmin, asyncHandler(async (req, res) => {
  const limite = limitar(req.query.limit, 40, 100);
  const where = {};
  if (req.query.estado) {
    const e = String(req.query.estado).toUpperCase();
    if (e === 'PENDIENTE' || e === 'CONFIRMADA' || e === 'CANCELADA') where.estado = e;
  }
  const items = await prisma.reserva.findMany({ where, include: { taller: { select: { id: true, nombre: true } } }, orderBy: { creadaEn: 'desc' }, take: limite });
  res.json({ items: items.map((i) => ({ ...i, taller: i.taller.nombre })) });
}));

router.patch('/reservas/:id', requiereAdmin, asyncHandler(async (req, res) => {
  const { datos, error } = validar(estadoSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const e = String(datos.estado).toUpperCase();
  if (e !== 'CONFIRMADA' && e !== 'CANCELADA') return res.status(400).json({ error: 'Estado inválido.', codigo: 'VALIDACION' });
  const reserva = await prisma.reserva.update({ where: { id: req.params.id }, data: { estado: e } });
  res.json({ ok: true, id: reserva.id, estado: reserva.estado });
}));

router.get('/pedidos', requiereAdmin, asyncHandler(async (req, res) => {
  const limite = limitar(req.query.limit, 40, 100);
  const where = {};
  if (req.query.estado) {
    const e = String(req.query.estado).toUpperCase();
    if (e === 'PENDIENTE' || e === 'CONFIRMADO' || e === 'CANCELADO') where.estado = e;
  }
  const items = await prisma.pedido.findMany({
    where,
    include: { items: { include: { producto: { select: { nombre: true } } } } },
    orderBy: { creadoEn: 'desc' },
    take: limite
  });
  res.json({ items: items.map((p) => ({ ...p, items: p.items.map((i) => ({ producto: i.producto.nombre, cantidad: i.cantidad, precioUnitario: i.precioUnitario })) })) });
}));

router.patch('/pedidos/:id', requiereAdmin, asyncHandler(async (req, res) => {
  const { datos, error } = validar(estadoSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const e = String(datos.estado).toUpperCase();
  if (e !== 'CONFIRMADO' && e !== 'CANCELADO') return res.status(400).json({ error: 'Estado inválido.', codigo: 'VALIDACION' });
  const pedido = await prisma.pedido.update({ where: { id: req.params.id }, data: { estado: e } });
  res.json({ ok: true, id: pedido.id, estado: pedido.estado });
}));

router.get('/colaboraciones', requiereAdmin, asyncHandler(async (req, res) => {
  const limite = limitar(req.query.limit, 40, 100);
  const where = {};
  if (req.query.estado) {
    const e = String(req.query.estado).toUpperCase();
    if (e === 'NUEVA' || e === 'ATENDIDA') where.estado = e;
  }
  const items = await prisma.colaboracion.findMany({
    where,
    include: { proyecto: { select: { nombre: true } } },
    orderBy: { creadaEn: 'desc' },
    take: limite
  });
  res.json({ items: items.map((i) => ({ ...i, proyecto: i.proyecto.nombre })) });
}));

router.patch('/colaboraciones/:id', requiereAdmin, asyncHandler(async (req, res) => {
  const { datos, error } = validar(estadoSchema, req.body || {});
  if (error) return res.status(400).json(error);
  const e = String(datos.estado).toUpperCase();
  if (e !== 'ATENDIDA') return res.status(400).json({ error: 'Estado inválido.', codigo: 'VALIDACION' });
  const colaboracion = await prisma.colaboracion.update({ where: { id: req.params.id }, data: { estado: e } });
  res.json({ ok: true, id: colaboracion.id, estado: colaboracion.estado });
}));

module.exports = router;
