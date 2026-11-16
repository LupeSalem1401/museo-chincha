'use strict';

const { z } = require('zod');

const opinionSchema = z.object({
  nombre: z.string().trim().max(80).optional().or(z.literal('')),
  email: z.string().trim().email('Correo inválido.').max(160).optional().or(z.literal('')),
  comentario: z.string().trim().min(8, 'Escribe al menos 8 caracteres.').max(800, 'Máximo 800 caracteres.'),
  valoracion: z.coerce.number().int().min(1).max(5).optional().nullable(),
  sitio_web: z.string().optional()
});

const reservaSchema = z.object({
  tallerSlug: z.string().trim().min(1),
  nombre: z.string().trim().min(2, 'Escribe tu nombre completo.').max(120),
  email: z.string().trim().email('Correo inválido.').max(160),
  telefono: z.string().trim().min(6, 'Teléfono inválido.').max(30),
  cantidad: z.coerce.number().int().min(1).max(10).default(1),
  notas: z.string().trim().max(500).optional().or(z.literal(''))
});

const pedidoItemSchema = z.object({
  productoSlug: z.string().trim().min(1),
  cantidad: z.coerce.number().int().min(1).max(10)
});

const pedidoSchema = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
  email: z.string().trim().email('Correo inválido.').max(160),
  telefono: z.string().trim().min(6, 'Teléfono inválido.').max(30),
  notas: z.string().trim().max(500).optional().or(z.literal('')),
  items: z.array(pedidoItemSchema).min(1, 'El carrito no puede estar vacío.')
});

const colaboracionSchema = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
  email: z.string().trim().email('Correo inválido.').max(160),
  mensaje: z.string().trim().min(10, 'Escribe al menos 10 caracteres.').max(800)
});

const loginSchema = z.object({
  email: z.string().trim().email('Correo inválido.'),
  password: z.string().min(10, 'Contraseña inválida.')
});

const intentoSchema = z.object({
  respuestas: z.array(z.object({
    preguntaId: z.string().trim().min(1),
    opcionId: z.string().trim().min(1)
  })).min(1)
});

const estadoSchema = z.object({
  estado: z.string().trim().min(1)
});

module.exports = {
  opinionSchema,
  reservaSchema,
  pedidoSchema,
  colaboracionSchema,
  loginSchema,
  intentoSchema,
  estadoSchema
};
