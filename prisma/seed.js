'use strict';

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.trim().toLowerCase() : '';
  const password = process.env.ADMIN_PASSWORD || '';
  const nombre = process.env.ADMIN_NAME || 'Equipo Museo';

  if (!email || password.length < 10) {
    console.log('Omite seed de admin: define ADMIN_EMAIL y ADMIN_PASSWORD (>=10) en .env');
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.admin.upsert({
    where: { email },
    update: { nombre, passwordHash, activo: true },
    create: { nombre, email, passwordHash, activo: true }
  });
  console.log('Admin creado/actualizado:', email);

  await prisma.taller.upsert({
    where: { id: 'ceramica-chincha' },
    update: {
      nombre: 'Taller de cerámica precolombina · técnica Chincha',
      descripcion: 'Sesiones de amasado, modelado y acabado de piezas con técnica Chincha, guiadas por el Prof. Reyes Florez Vera en el Mirador El Centinela.',
      duracion: '2 horas',
      fecha: new Date('2026-05-17T15:00:00-05:00'),
      horario: '3:00 — 5:00 p.m.',
      precio: 10,
      moneda: 'S/',
      estado: 'Histórico / nueva fecha por confirmar',
      lugar: 'Mirador Turístico El Centinela, Km 185, Chincha Baja',
      fuente: 'Página de talleres HA, convocatoria mayo 2026.',
      nota: 'El costo habitual es S/ 10 con materiales. No hay cupos ni fechas futuras confirmadas en el sitio.',
      activo: true
    },
    create: {
      id: 'ceramica-chincha',
      nombre: 'Taller de cerámica precolombina · técnica Chincha',
      descripcion: 'Sesiones de amasado, modelado y acabado de piezas con técnica Chincha, guiadas por el Prof. Reyes Florez Vera en el Mirador El Centinela.',
      duracion: '2 horas',
      fecha: new Date('2026-05-17T15:00:00-05:00'),
      horario: '3:00 — 5:00 p.m.',
      precio: 10,
      moneda: 'S/',
      estado: 'Histórico / nueva fecha por confirmar',
      lugar: 'Mirador Turístico El Centinela, Km 185, Chincha Baja',
      fuente: 'Página de talleres HA, convocatoria mayo 2026.',
      nota: 'El costo habitual es S/ 10 con materiales. No hay cupos ni fechas futuras confirmadas en el sitio.',
      activo: true
    }
  });

  const productos = [
    { id: 'ludo-chincha', nombre: 'Ludo Chincha', categoria: 'Juego educativo', descripcion: 'Juego de mesa con identidad chincha: fichas Jaguar, Tótem, Pez, Pelícano, Venado, Sol, Textil y Gato.', activo: true },
    { id: 'iman-centinela', nombre: 'Imán Huaca Centinela', categoria: 'Imán', descripcion: 'Imán con motivo de la Huaca Centinela.', activo: true },
    { id: 'iman-escudo', nombre: 'Imán Escudo Chincha', categoria: 'Imán', descripcion: 'Imán con el escudo Chincha.', activo: true },
    { id: 'iman-frisos', nombre: 'Imán Frisos', categoria: 'Imán', descripcion: 'Imán con grecas y frisos del valle.', activo: true },
    { id: 'iman-hatun-auca', nombre: 'Imán Hatun Auca', categoria: 'Imán', descripcion: 'Imán con el guerrero Hatun Auca.', activo: true },
    { id: 'llavero-jaguar', nombre: 'Llavero Jaguar', categoria: 'Llavero', descripcion: 'Llavero con motivo de jaguar.', activo: true },
    { id: 'llavero-guerrero', nombre: 'Llavero Guerrero', categoria: 'Llavero', descripcion: 'Llavero con el guerrero Hatun Auca.', activo: true },
    { id: 'llavero-pez', nombre: 'Llavero Pez', categoria: 'Llavero', descripcion: 'Llavero con el pez, vinculado a Urpihuachay y al mar.', activo: true },
    { id: 'llavero-pelicano', nombre: 'Llavero Pelícano', categoria: 'Llavero', descripcion: 'Llavero con el pelícano, ave del puerto.', activo: true }
  ];
  for (const p of productos) {
    await prisma.producto.upsert({ where: { id: p.id }, update: p, create: p });
  }

  const proyectos = [
    { id: 'huancor', nombre: 'Jornada de limpieza de Huancor', descripcion: 'Faena comunitaria para limpiar y proteger la huaca de Huancor.', activo: true },
    { id: 'mama-cocha', nombre: 'Mama Cocha: el mar como madre', descripcion: 'Difusión del vínculo entre el mar chincha y la identidad del valle.', activo: true },
    { id: 'identidad', nombre: 'Día de la Identidad Regional y carteles', descripcion: 'Jornada de difusión en colegios y plazas.', activo: true }
  ];
  for (const p of proyectos) {
    await prisma.proyecto.upsert({ where: { id: p.id }, update: p, create: p });
  }

  const preguntas = [
    { id: 'q1', enunciado: '¿Cuál fue la capital del reino Chincha?', dificultad: 'FACIL', cultura: 'chincha', explicacion: 'La Centinela, en Chincha Baja, es presentada por el proyecto como capital del reino.' },
    { id: 'q2', enunciado: '¿Qué dios creador aparece en la religión chincha?', dificultad: 'FACIL', cultura: 'chincha', explicacion: 'La sala Chincha menciona a Chinchaycamac como dios creador y a Urpihuachay como diosa de peces y aves.' },
    { id: 'q3', enunciado: '¿Qué cultura es conocida por sus textiles bordados y trepanaciones?', dificultad: 'FACIL', cultura: 'paracas', explicacion: 'La Sala I destaca los textiles bordados, las trepanaciones y las cabezas alargadas de Paracas.' },
    { id: 'q4', enunciado: '¿Dónde nació la cultura Topará?', dificultad: 'MEDIA', cultura: 'topara', explicacion: 'La Sala II la sitúa en la quebrada de Topará, entre Chincha y Pisco.' },
    { id: 'q5', enunciado: '¿Qué sitio es presentado como puerto del reino Chincha?', dificultad: 'MEDIA', cultura: 'chincha', explicacion: 'Tambo de Mora aparece como puerto del reino, asociado a balsas y comercio.' },
    { id: 'q6', enunciado: '¿Qué significa Chinchaysuyo según el proyecto?', dificultad: 'MEDIA', cultura: 'inca', explicacion: 'La Sala V lo llama “Cuarto Chincha”, de Carabayllo a Quito.' },
    { id: 'q7', enunciado: '¿Qué producto marino fue clave en el comercio chincha?', dificultad: 'MEDIA', cultura: 'chincha', explicacion: 'El proyecto menciona el mullu/spondylus y la ruta del Spondylus.' },
    { id: 'q8', enunciado: '¿Qué cultura se asocia a los geoglifos de Pampa de Ñoco?', dificultad: 'MEDIA', cultura: 'nazca', explicacion: 'La Sala III vincula la Pampa de Ñoco con la frontera norte nazca.' },
    { id: 'q9', enunciado: '¿Quién excavó Paracas en 1925?', dificultad: 'DIFICIL', cultura: 'paracas', explicacion: 'La Sala I recuerda que Julio C. Tello excavó Paracas en 1925.' },
    { id: 'q10', enunciado: '¿Quién bautizó la cultura Topará en 1960?', dificultad: 'DIFICIL', cultura: 'topara', explicacion: 'La Sala II cita a Edward Lanning (1960) y la quebrada Topará.' },
    { id: 'q11', enunciado: '¿Cómo se llama la deidad de peces y aves?', dificultad: 'DIFICIL', cultura: 'chincha', explicacion: 'Urpihuachay es presentada como diosa de peces y aves.' },
    { id: 'q12', enunciado: '¿Qué animal se asocia al nombre Chincha en el proyecto?', dificultad: 'FACIL', cultura: 'chincha', explicacion: 'La tienda recuerda que “Chincha significa jaguar”.' }
  ];
  for (const p of preguntas) {
    await prisma.pregunta.upsert({ where: { id: p.id }, update: p, create: { ...p, activa: true } });
  }

  await prisma.opcion.deleteMany({ where: { preguntaId: { in: ['q1','q2','q3','q4','q5','q6','q7','q8','q9','q10','q11','q12'] } } });
  const opciones = [
    { id: 'q1o1', preguntaId: 'q1', texto: 'La Centinela', esCorrecta: true, orden: 1 },
    { id: 'q1o2', preguntaId: 'q1', texto: 'Cahuachi', esCorrecta: false, orden: 2 },
    { id: 'q1o3', preguntaId: 'q1', texto: 'Machu Picchu', esCorrecta: false, orden: 3 },
    { id: 'q1o4', preguntaId: 'q1', texto: 'Chan Chan', esCorrecta: false, orden: 4 },
    { id: 'q2o1', preguntaId: 'q2', texto: 'Chinchaycamac', esCorrecta: true, orden: 1 },
    { id: 'q2o2', preguntaId: 'q2', texto: 'Viracocha', esCorrecta: false, orden: 2 },
    { id: 'q2o3', preguntaId: 'q2', texto: 'Inti', esCorrecta: false, orden: 3 },
    { id: 'q2o4', preguntaId: 'q2', texto: 'Pachacámac', esCorrecta: false, orden: 4 },
    { id: 'q3o1', preguntaId: 'q3', texto: 'Paracas', esCorrecta: true, orden: 1 },
    { id: 'q3o2', preguntaId: 'q3', texto: 'Inca', esCorrecta: false, orden: 2 },
    { id: 'q3o3', preguntaId: 'q3', texto: 'Chincha', esCorrecta: false, orden: 3 },
    { id: 'q3o4', preguntaId: 'q3', texto: 'Topará', esCorrecta: false, orden: 4 },
    { id: 'q4o1', preguntaId: 'q4', texto: 'En la quebrada de Topará, entre Chincha y Pisco', esCorrecta: true, orden: 1 },
    { id: 'q4o2', preguntaId: 'q4', texto: 'En el Cusco', esCorrecta: false, orden: 2 },
    { id: 'q4o3', preguntaId: 'q4', texto: 'En la Pampa de Ñoco', esCorrecta: false, orden: 3 },
    { id: 'q4o4', preguntaId: 'q4', texto: 'En Ecuador', esCorrecta: false, orden: 4 },
    { id: 'q5o1', preguntaId: 'q5', texto: 'Tambo de Mora', esCorrecta: true, orden: 1 },
    { id: 'q5o2', preguntaId: 'q5', texto: 'La Centinela', esCorrecta: false, orden: 2 },
    { id: 'q5o3', preguntaId: 'q5', texto: 'Huancor', esCorrecta: false, orden: 3 },
    { id: 'q5o4', preguntaId: 'q5', texto: 'Cerro del Gentil', esCorrecta: false, orden: 4 },
    { id: 'q6o1', preguntaId: 'q6', texto: 'El cuarto imperial que lleva el nombre de Chincha', esCorrecta: true, orden: 1 },
    { id: 'q6o2', preguntaId: 'q6', texto: 'El camino del pescado', esCorrecta: false, orden: 2 },
    { id: 'q6o3', preguntaId: 'q6', texto: 'La isla del Spondylus', esCorrecta: false, orden: 3 },
    { id: 'q6o4', preguntaId: 'q6', texto: 'El templo del Sol', esCorrecta: false, orden: 4 },
    { id: 'q7o1', preguntaId: 'q7', texto: 'El mullu / spondylus', esCorrecta: true, orden: 1 },
    { id: 'q7o2', preguntaId: 'q7', texto: 'El hierro', esCorrecta: false, orden: 2 },
    { id: 'q7o3', preguntaId: 'q7', texto: 'El trigo', esCorrecta: false, orden: 3 },
    { id: 'q7o4', preguntaId: 'q7', texto: 'La seda', esCorrecta: false, orden: 4 },
    { id: 'q8o1', preguntaId: 'q8', texto: 'Nazca', esCorrecta: true, orden: 1 },
    { id: 'q8o2', preguntaId: 'q8', texto: 'Inca', esCorrecta: false, orden: 2 },
    { id: 'q8o3', preguntaId: 'q8', texto: 'Topará', esCorrecta: false, orden: 3 },
    { id: 'q8o4', preguntaId: 'q8', texto: 'Chincha', esCorrecta: false, orden: 4 },
    { id: 'q9o1', preguntaId: 'q9', texto: 'Julio C. Tello', esCorrecta: true, orden: 1 },
    { id: 'q9o2', preguntaId: 'q9', texto: 'Edward Lanning', esCorrecta: false, orden: 2 },
    { id: 'q9o3', preguntaId: 'q9', texto: 'María Reiche', esCorrecta: false, orden: 3 },
    { id: 'q9o4', preguntaId: 'q9', texto: 'Max Uhle', esCorrecta: false, orden: 4 },
    { id: 'q10o1', preguntaId: 'q10', texto: 'Edward Lanning', esCorrecta: true, orden: 1 },
    { id: 'q10o2', preguntaId: 'q10', texto: 'Julio C. Tello', esCorrecta: false, orden: 2 },
    { id: 'q10o3', preguntaId: 'q10', texto: 'Túpac Yupanqui', esCorrecta: false, orden: 3 },
    { id: 'q10o4', preguntaId: 'q10', texto: 'Chinchaycapac', esCorrecta: false, orden: 4 },
    { id: 'q11o1', preguntaId: 'q11', texto: 'Urpihuachay', esCorrecta: true, orden: 1 },
    { id: 'q11o2', preguntaId: 'q11', texto: 'Chinchaycamac', esCorrecta: false, orden: 2 },
    { id: 'q11o3', preguntaId: 'q11', texto: 'Mama Cocha', esCorrecta: false, orden: 3 },
    { id: 'q11o4', preguntaId: 'q11', texto: 'Pachacámac', esCorrecta: false, orden: 4 },
    { id: 'q12o1', preguntaId: 'q12', texto: 'Jaguar', esCorrecta: true, orden: 1 },
    { id: 'q12o2', preguntaId: 'q12', texto: 'Cóndor', esCorrecta: false, orden: 2 },
    { id: 'q12o3', preguntaId: 'q12', texto: 'Venado', esCorrecta: false, orden: 3 },
    { id: 'q12o4', preguntaId: 'q12', texto: 'Pelícano', esCorrecta: false, orden: 4 }
  ];
  for (const o of opciones) {
    await prisma.opcion.create({ data: o });
  }

  console.log('Seed completado.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
