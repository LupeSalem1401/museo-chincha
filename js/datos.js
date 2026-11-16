/* Datos educativos del proyecto HA · Chincha Milenaria.
   Todo el contenido proviene de las páginas existentes del museo.
   No se añaden fechas, precios, cupos, coordenadas ni piezas no verificadas. */
const DATOS_MUSEO = {
  meta: {
    actualizado: '2026-10',
    aviso: 'Contenido basado en las salas y materiales del proyecto HA. Las ilustraciones y mapas se identifican como tales; no se certifica la autenticidad de piezas fotografiadas.'
  },

  culturas: [
    {
      id: 'paracas',
      nombre: 'Paracas en Chincha',
      corto: 'Paracas',
      sala: 'Sala I',
      periodo: '800 — 100 a.C.',
      periodoFicha: 'Paracas Temprano-Medio · 800 — 200 a.C.',
      ubicacion: 'Chincha Baja: Cerro del Gentil, Pampa de Ñoco, El Mono y San Pablo.',
      descripcion: 'Antes del reino Chincha, el valle ya era sagrado: plataformas en el Cerro del Gentil, fardos funerarios y los textiles más finos del mundo andino.',
      sociedad: 'El contenido del proyecto describe aldeas de pescadores en Tambo de Mora y trueque de pescado por maíz de la parte alta. No se detalla más la organización social.',
      economia: 'Pesca, agricultura e intercambio entre la costa y la parte alta del valle.',
      arte: 'Textiles bordados, cerámica, trepanaciones y cabezas alargadas.',
      religion: 'Culto a los muertos y al dios Oculado, según la sala Paracas.',
      sitios: ['Cerro del Gentil', 'Pampa de Ñoco', 'El Mono', 'San Pablo'],
      imagenes: [
        { src: 'img/Cerrogentil.webp', alt: 'Cerro del Gentil, plataforma Paracas en Chincha Baja', pie: 'Cerro del Gentil · plataforma Paracas (230 × 100 m).' },
        { src: 'img/MaParacas.jpg', alt: 'Mapa de sitios Paracas en el valle de Chincha', pie: 'Mapa Paracas en Chincha.' },
        { src: 'img/Cultpr.jpg', alt: 'Ilustración HA sobre Paracas en el valle', pie: 'Ilustración del proyecto HA.' }
      ],
      legado: 'Riego por inundación y culto a los muertos que hereda Topará.',
      fuente: 'Sala I del proyecto HA; se cita la excavación de Paracas por Julio C. Tello en 1925.',
      enlace: 'cultura-paracas.html'
    },
    {
      id: 'topara',
      nombre: 'Topará',
      corto: 'Topará',
      sala: 'Sala II',
      periodo: '200 a.C. — 100 d.C.',
      periodoFicha: '200 a.C. — 100 d.C. · entre Paracas y Nazca',
      ubicacion: 'Quebrada de Topará, entre Chincha y Pisco; Jahuay, Chongos, La Cumbe y Pampa de Ñoco.',
      descripcion: 'La cultura puente nacida entre Chincha y Pisco: antesala directa del reino Chincha. Cerámica Jahuay, Chongos y Campana.',
      sociedad: 'Pescadores, tejedores y navegantes de caballitos de totora, según la ficha de la sala.',
      economia: 'Pesca, tejido, navegación e intercambio; ocupación del litoral y del valle medio.',
      arte: 'Cerámica Jahuay negra fina, Chongos naranja y Campana.',
      religion: 'No se detalla en el contenido disponible del proyecto.',
      sitios: ['Jahuay', 'Chongos', 'La Cumbe', 'Pampa de Ñoco'],
      imagenes: [
        { src: 'img/puentetop.jpg', alt: 'Puente y quebrada de Topará entre Chincha y Pisco', pie: 'Quebrada de Topará.' },
        { src: 'img/jahuay.jpg', alt: 'Cerámica Topará estilo Jahuay del valle', pie: 'Cerámica Jahuay.' },
        { src: 'img/chongos.webp', alt: 'Piezas Topará Chongos y Campana', pie: 'Chongos.' }
      ],
      legado: 'Puente directo al reino Chincha: mismas pampas y mismos puertos.',
      fuente: 'Sala II del proyecto HA; se cita a Edward Lanning (1960) y la quebrada Topará.',
      enlace: 'cultura-topara.html'
    },
    {
      id: 'nazca',
      nombre: 'Nazca en Chincha',
      corto: 'Nazca',
      sala: 'Sala III',
      periodo: '100 — 700 d.C.',
      periodoFicha: '100 — 700 d.C. · contemporánea a Topará tardía',
      ubicacion: 'Pampa de Ñoco, San Pablo, Soto y Huaca San Miguel.',
      descripcion: 'Chincha fue la frontera norte nazca: geoglifos en Pampa de Ñoco, aldeas en San Pablo y acueductos que los chinchanos aún usan.',
      sociedad: 'El contenido menciona colonias nazca y aldeas locales; no se detalla la organización social.',
      economia: 'Agricultura, pesca e intercambio de cerámica de Ica por pescado seco.',
      arte: 'Cerámica polícroma importada de Ica y producida en San Pablo; geoglifos trapezoidales y espirales.',
      religion: 'Culto al agua y calendario agrícola, según la sala Nazca.',
      sitios: ['Pampa de Ñoco', 'San Pablo', 'Soto', 'Huaca San Miguel'],
      imagenes: [
        { src: 'img/pampa.jpg', alt: 'Geoglifos y paisaje de la Pampa de Ñoco en Chincha', pie: 'Pampa de Ñoco.' },
        { src: 'img/naz.jpg', alt: 'Cerámica polícroma Nazca vinculada a Chincha', pie: 'Cerámica Nazca.' },
        { src: 'img/Lineas-de-Nazca.jpg', alt: 'Trazos y líneas asociadas a Nazca', pie: 'Líneas y trazos.' }
      ],
      legado: 'Calendario agrícola y culto al agua que continúa en la fiesta del Hatajo, según el proyecto.',
      fuente: 'Sala III del proyecto HA.',
      enlace: 'cultura-nazca.html'
    },
    {
      id: 'chincha',
      nombre: 'Reino Chincha',
      corto: 'Chincha',
      sala: 'Sala IV',
      periodo: '1200 — 1533 d.C.',
      periodoFicha: '1200 — 1533 d.C. · integrado al Tahuantinsuyo hacia 1476',
      ubicacion: 'Valle de Chincha: La Centinela (Chincha Baja), Tambo de Mora y el valle medio.',
      descripcion: 'Los “Fenicios de América”: 6.000 mercaderes, 10.000 pescadores y 12.000 agricultores bajo el Chinchaycapac. Flota de balsas con vela de Ecuador a Chile, mullu/spondylus, balanzas y trueque formalizado.',
      sociedad: 'Señorío aristocrático y teocrático, sociedad clasista. Rey Chinchaycapac; nobleza militar, sacerdotal y comercial; pueblo de mercaderes, pescadores y agricultores.',
      economia: 'Pescado seco, calabazas y mullu; rutas Ecuador↔Chile y hacia la sierra y el Collao (cobre, lana, llamas). Puerto en Tambo de Mora.',
      arte: 'Cerámica policromada con motivos geométricos, aves y peces; remos ceremoniales y vigas funerarias; xilografía; textilería fina; metalurgia en oro y plata.',
      religion: 'Chinchaycamac (dios creador) y Urpihuachay (diosa de peces y aves).',
      sitios: ['La Centinela', 'Tambo de Mora', 'Centinela Inca'],
      imagenes: [
        { src: 'img/cultchin.jpg', alt: 'Ilustración HA: Señor Chincha con balsas y collar de spondylus', pie: 'Ilustración del Señor Chincha.' },
        { src: 'img/ceramica-chincha.webp', alt: 'Cerámica Chincha policromada con aves y peces', pie: 'Cerámica Chincha.' },
        { src: 'img/mapa-reino-chincha.jpg', alt: 'Mapa del Reino de Chincha y sus rutas comerciales', pie: 'Mapa del reino.' }
      ],
      legado: 'Chinchaysuyo, red de caminos de la costa, ruta del Spondylus y talleres de cerámica en el Mirador El Centinela.',
      fuente: 'Sala IV e infografía del proyecto HA.',
      enlace: 'cultura-chincha.html'
    },
    {
      id: 'inca',
      nombre: 'Inca en Chincha',
      corto: 'Inca',
      sala: 'Sala V',
      periodo: '1476 — 1533 d.C.',
      periodoFicha: '1476 — 1533 · Horizonte Tardío',
      ubicacion: 'Centinela Inca, Tambo de Mora inca y Qhapaq Ñan costero (El Carmen–Chincha Baja).',
      descripcion: 'Chincha no fue vencida: fue elegida. Su curaca pactó con Túpac Yupanqui, su puerto movió el imperio y su nombre bautizó el Chinchaysuyo.',
      sociedad: 'El curaca Tamachincha pacta con Túpac Yupanqui; Chincha conserva flota y curacazgo, según la ficha de la sala.',
      economia: 'Puerto de Tambo de Mora, collcas y tributo en pescado seco y maíz.',
      arte: 'El contenido del proyecto no detalla piezas inca-chincha específicas.',
      religion: 'No se detalla en el contenido disponible del proyecto.',
      sitios: ['Centinela Inca', 'Tambo de Mora', 'Qhapaq Ñan costero'],
      imagenes: [
        { src: 'img/centinela-inca.jpg', alt: 'Centinela Inca: tambo y collcas junto a la capital chincha', pie: 'Centinela Inca.' },
        { src: 'img/qhapaq-nan.jpg', alt: 'Qhapaq Ñan, camino costero en Chincha', pie: 'Qhapaq Ñan.' },
        { src: 'img/suyo.png', alt: 'Mapa del Chinchaysuyo inca', pie: 'Mapa del Chinchaysuyo.' }
      ],
      legado: 'Quechua chinchay y camino costero que aún se camina, según el proyecto.',
      fuente: 'Sala V del proyecto HA.',
      enlace: 'cultura-inca.html'
    }
  ],

  periodos: [
    { id: 'formativo', nombre: 'Formativo / Paracas', rango: '800 — 100 a.C.', nota: 'Paracas Temprano-Medio.' },
    { id: 'transicion', nombre: 'Transición Topará', rango: '200 a.C. — 100 d.C.', nota: 'Se superpone con el final de Paracas y el inicio de Nazca.' },
    { id: 'nazca', nombre: 'Nazca en Chincha', rango: '100 — 700 d.C.', nota: 'Contemporánea a la Topará tardía.' },
    { id: 'reino', nombre: 'Reino Chincha', rango: '1200 — 1533 d.C.', nota: 'El valle se unifica bajo Chincha.' },
    { id: 'inca', nombre: 'Inca / Chinchaysuyo', rango: '1476 — 1533 d.C.', nota: 'Se superpone con el tramo final del reino Chincha.' },
    { id: 'colonial', nombre: 'Colonia y memoria', rango: '1533 — actualidad', nota: 'Fuentes, investigación y proyectos de conservación.' }
  ],

  eventos: [
    { id: 'e-paracas', periodo: 'formativo', inicio: -800, fin: -100, fecha: '800 — 100 a.C.', titulo: 'Paracas en el valle', cultura: 'paracas', descripcion: 'Plataformas del Cerro del Gentil, fardos funerarios y textiles bordados. Tambo de Mora aparece como ámbito de pescadores.', enlace: 'cultura-paracas.html' },
    { id: 'e-topara', periodo: 'transicion', inicio: -200, fin: 100, fecha: '200 a.C. — 100 d.C.', titulo: 'Nace Topará', cultura: 'topara', descripcion: 'En la quebrada de Topará y Jahuay se desarrolla la cultura puente entre Paracas y Nazca. Edward Lanning la estudia en 1960.', enlace: 'cultura-topara.html' },
    { id: 'e-nazca', periodo: 'nazca', inicio: 100, fin: 700, fecha: '100 — 700 d.C.', titulo: 'Frontera norte nazca', cultura: 'nazca', descripcion: 'Geoglifos en Pampa de Ñoco, aldeas en San Pablo y cerámica polícroma. El proyecto menciona la sequía de El Niño hacia el 600.', enlace: 'cultura-nazca.html' },
    { id: 'e-reino', periodo: 'reino', inicio: 1200, fin: 1533, fecha: '1200', titulo: 'Chincha se vuelve reino', cultura: 'chincha', descripcion: 'La Centinela se convierte en capital y el valle se unifica bajo el Chinchaycapac.', enlace: 'cultura-chincha.html' },
    { id: 'e-apogeo', periodo: 'reino', inicio: 1300, fin: 1450, fecha: '1300 — 1450', titulo: 'Apogeo mercader', cultura: 'chincha', descripcion: 'Flota de balsas de Ecuador a Chile, 6.000 mercaderes y ruta del Spondylus.', enlace: 'cultura-chincha.html' },
    { id: 'e-inca', periodo: 'inca', inicio: 1470, fin: 1476, fecha: '1470 — 1476', titulo: 'Pacto con el Inca', cultura: 'inca', descripcion: 'Alianza con Túpac Inca Yupanqui. Chincha conserva flota y curacazgo; su nombre bautiza el Chinchaysuyo.', enlace: 'cultura-inca.html' },
    { id: 'e-fin', periodo: 'colonial', inicio: 1532, fin: 1533, fecha: '1532 — 1533', titulo: 'Cajamarca y fin del reino', cultura: 'chincha', descripcion: 'El Señor de Chincha muere en Cajamarca, según el relato del proyecto. Se inicia la Chincha colonial y afroperuana.', enlace: 'cultura-chincha.html' },
    { id: 'e-tello', periodo: 'colonial', inicio: 1925, fin: 1925, fecha: '1925', titulo: 'Tello excava Paracas', cultura: 'paracas', descripcion: 'Julio C. Tello excava Paracas, como recuerda la Sala I.', enlace: 'cultura-paracas.html' },
    { id: 'e-lanning', periodo: 'colonial', inicio: 1960, fin: 1960, fecha: '1960', titulo: 'Lanning y Topará', cultura: 'topara', descripcion: 'Edward Lanning bautiza la cultura Topará por la quebrada del mismo nombre.', enlace: 'cultura-topara.html' },
    { id: 'e-mirador', periodo: 'colonial', inicio: 2025, fin: 2025, fecha: 'Jul — Ago 2025', titulo: 'Se levanta el Mirador El Centinela', cultura: 'chincha', descripcion: 'El equipo HA documenta el proceso de la escultura del Señor Chincha y la creación del mirador.', enlace: 'mirador.html' },
    { id: 'e-talleres', periodo: 'colonial', inicio: 2026, fin: 2026, fecha: '2026', titulo: 'Talleres y programación cultural', cultura: 'chincha', descripcion: 'Taller de cerámica, limpieza de Huancor, Mama Cocha y Día de la Identidad Regional, según la cronología HA.', enlace: 'talleres.html' }
  ],

  sitios: [
    {
      id: 'la-centinela',
      nombre: 'La Centinela',
      cultura: 'chincha',
      distrito: 'Chincha Baja / Tambo de Mora',
      descripcion: 'Capital del reino Chincha, formada por conjuntos de pirámides de adobe y tapia. El proyecto la presenta como centro político, administrativo y de culto.',
      imagen: 'img/La_Centinela_(Sector_VIII).png',
      alt: 'La Centinela, sector VIII: plataformas de la capital chincha',
      lat: -13.4500312,
      lng: -76.1714943,
      precision: 'Coordenada verificada en OpenStreetMap para el sitio arqueológico La Centinela.',
      fuente: 'Proyecto HA; OpenStreetMap (way 156689352).',
      enlace: 'cultura-chincha.html'
    },
    {
      id: 'tambo-de-mora',
      nombre: 'Tambo de Mora',
      cultura: 'chincha',
      distrito: 'Tambo de Mora',
      descripcion: 'Puerto del reino Chincha y conjunto de pirámides relacionado con La Centinela. El proyecto lo describe como punto de embarque de pescado seco, maíz y productos de intercambio.',
      imagen: 'img/tambo_de_mora.jpg',
      alt: 'Tambo de Mora: puerto del reino Chincha',
      lat: null,
      lng: null,
      precision: 'Sin coordenada exacta verificada para el conjunto arqueológico en este proyecto. No se coloca marcador.',
      fuente: 'Sala Chincha del proyecto HA.',
      enlace: 'cultura-chincha.html'
    },
    {
      id: 'huancor',
      nombre: 'Huancor',
      cultura: 'chincha',
      distrito: 'Alto Larán',
      descripcion: 'Sitio de petroglifos vinculado a jornadas de limpieza del equipo HA. El proyecto lo menciona como huaca a proteger; el detalle arqueológico no se desarrolla en sus páginas.',
      imagen: 'img/afiche-huancor.png',
      alt: 'Afiche de la jornada de limpieza de Huancor',
      lat: null,
      lng: null,
      precision: 'Sin coordenadas verificadas en el proyecto. No se coloca marcador.',
      fuente: 'Página de talleres y proyectos HA.',
      enlace: 'talleres.html'
    },
    {
      id: 'mirador',
      nombre: 'Mirador Turístico El Centinela',
      cultura: 'chincha',
      distrito: 'Chincha Baja',
      descripcion: 'Mirador comunitario “Señor de los Mares”, con escultura del Señor Chincha, paneles, talleres y vista a La Centinela y Tambo de Mora.',
      imagen: 'img/mirador-centinela.jpg',
      alt: 'Mirador Turístico El Centinela, Señor de los Mares',
      lat: null,
      lng: null,
      precision: 'Dirección documentada: Bajada de La Perla, Panamericana Sur Km 185. No hay coordenada exacta verificada en el proyecto.',
      fuente: 'Página del Mirador y del proyecto HA.',
      enlace: 'mirador.html'
    },
    {
      id: 'cerro-gentil',
      nombre: 'Cerro del Gentil',
      cultura: 'paracas',
      distrito: 'Chincha Baja',
      descripcion: 'Plataforma Paracas de 230 × 100 m, según la Sala I. Forma parte del paisaje arqueológico de Pampa de Ñoco.',
      imagen: 'img/Cerrogentil.webp',
      alt: 'Cerro del Gentil, plataforma Paracas en Chincha Baja',
      lat: null,
      lng: null,
      precision: 'Sin coordenadas verificadas en el proyecto. No se coloca marcador.',
      fuente: 'Sala Paracas.',
      enlace: 'cultura-paracas.html'
    },
    {
      id: 'jahuay',
      nombre: 'Jahuay',
      cultura: 'topara',
      distrito: 'Costa de Chincha / Pisco',
      descripcion: 'Puerto y ámbito de la cultura Topará, asociado a pescadores y cerámica negra fina, según la Sala II.',
      imagen: 'img/jahuay.jpg',
      alt: 'Cerámica Topará estilo Jahuay',
      lat: null,
      lng: null,
      precision: 'Sin coordenadas verificadas en el proyecto. No se coloca marcador.',
      fuente: 'Sala Topará.',
      enlace: 'cultura-topara.html'
    },
    {
      id: 'pampa-noco',
      nombre: 'Pampa de Ñoco',
      cultura: 'nazca',
      distrito: 'Chincha Baja / Grocio Prado',
      descripcion: 'Pampa con geoglifos trapezoidales y espirales asociados a la frontera norte nazca, según la Sala III.',
      imagen: 'img/pampa.jpg',
      alt: 'Paisaje de la Pampa de Ñoco',
      lat: null,
      lng: null,
      precision: 'Sin coordenada exacta del conjunto de geoglifos. No se coloca marcador.',
      fuente: 'Sala Nazca.',
      enlace: 'cultura-nazca.html'
    },
    {
      id: 'centinela-inca',
      nombre: 'Centinela Inca',
      cultura: 'inca',
      distrito: 'Chincha Baja',
      descripcion: 'Tambo y collcas levantados junto a la capital chincha durante el Horizonte Tardío.',
      imagen: 'img/centinela-inca.jpg',
      alt: 'Centinela Inca: tambo y collcas',
      lat: null,
      lng: null,
      precision: 'Sin coordenadas verificadas en el proyecto. No se coloca marcador.',
      fuente: 'Sala Inca.',
      enlace: 'cultura-inca.html'
    }
  ],

  piezas: [
    {
      id: 'PZ-001',
      nombre: 'Cerámica policromada chincha',
      descripcion: 'Registro fotográfico de cerámica Chincha con aves, peces y motivos geométricos. El proyecto no detalla procedencia, excavación ni autenticidad de la pieza.',
      cultura: 'chincha',
      periodo: '1200 — 1533 d.C.',
      material: 'Cerámica',
      funcion: 'No detallada en el proyecto.',
      imagen: 'img/ceramica-chincha.webp',
      alt: 'Cerámica Chincha policromada con aves y peces',
      procedencia: 'Material del proyecto HA.',
      tipo: 'registro',
      categoria: 'Cerámica'
    },
    {
      id: 'PZ-002',
      nombre: 'Chinchaycamac',
      descripcion: 'Escultura de piedra presentada por el proyecto como pieza registrada en el valle y asociada al dios creador chincha.',
      cultura: 'chincha',
      periodo: '1200 — 1533 d.C.',
      material: 'Piedra',
      funcion: 'Culto / representación de deidad, según el proyecto.',
      imagen: 'img/chinchaycamac.png',
      alt: 'Chinchaycamac: escultura de piedra, dios creador chincha',
      procedencia: 'Sala Chincha del proyecto HA.',
      tipo: 'registro',
      categoria: 'Escultura'
    },
    {
      id: 'PZ-003',
      nombre: 'Cerámica Jahuay',
      descripcion: 'Cerámica Topará de estilo Jahuay, descrita como negra fina y pulida. La imagen es material del proyecto; no se certifica autenticidad ni contexto de hallazgo.',
      cultura: 'topara',
      periodo: '200 a.C. — 100 d.C.',
      material: 'Cerámica',
      funcion: 'No detallada en el proyecto.',
      imagen: 'img/jahuay.jpg',
      alt: 'Cerámica Topará estilo Jahuay',
      procedencia: 'Sala Topará del proyecto HA.',
      tipo: 'registro',
      categoria: 'Cerámica'
    },
    {
      id: 'PZ-004',
      nombre: 'Cerámica Nazca en Chincha',
      descripcion: 'Cerámica polícroma vinculada a la frontera norte nazca y a la producción local en San Pablo, según la Sala III.',
      cultura: 'nazca',
      periodo: '100 — 700 d.C.',
      material: 'Cerámica',
      funcion: 'No detallada en el proyecto.',
      imagen: 'img/naz.jpg',
      alt: 'Cerámica polícroma Nazca vinculada a Chincha',
      procedencia: 'Sala Nazca del proyecto HA.',
      tipo: 'registro',
      categoria: 'Cerámica'
    },
    {
      id: 'PZ-005',
      nombre: 'Manto Paracas (ilustración)',
      descripcion: 'Ilustración del proyecto sobre los mantos bordados Paracas. No es una fotografía de una pieza arqueológica auténtica.',
      cultura: 'paracas',
      periodo: '800 — 100 a.C.',
      material: 'Textil (representado)',
      funcion: 'Contexto funerario, según el relato de la sala.',
      imagen: 'img/Cultpr.jpg',
      alt: 'Ilustración HA sobre Paracas en el valle',
      procedencia: 'Ilustración del proyecto HA.',
      tipo: 'ilustracion',
      categoria: 'Textil'
    },
    {
      id: 'PZ-006',
      nombre: 'Señor Chincha con balsas (ilustración)',
      descripcion: 'Ilustración del proyecto que representa al Señor Chincha, el comercio marítimo y el collar de spondylus.',
      cultura: 'chincha',
      periodo: '1200 — 1533 d.C.',
      material: 'Ilustración digital',
      funcion: 'Recurso educativo.',
      imagen: 'img/cultchin.jpg',
      alt: 'Ilustración HA: Señor Chincha con balsas y collar de spondylus',
      procedencia: 'Ilustración del proyecto HA.',
      tipo: 'ilustracion',
      categoria: 'Ilustración'
    },
    {
      id: 'PZ-007',
      nombre: 'Mapa del Reino de Chincha',
      descripcion: 'Mapa del dominio Chincha, Pisco, Ica y Nazca y de la red comercial Ecuador–Chile, según el material del proyecto.',
      cultura: 'chincha',
      periodo: '1200 — 1533 d.C.',
      material: 'Mapa digital',
      funcion: 'Recurso educativo.',
      imagen: 'img/mapa-reino-chincha.jpg',
      alt: 'Mapa del Reino de Chincha y sus rutas comerciales',
      procedencia: 'Sala Chincha del proyecto HA.',
      tipo: 'mapa',
      categoria: 'Mapa'
    },
    {
      id: 'PZ-008',
      nombre: 'Lámina Pre-Chincha',
      descripcion: 'Ilustración del tríptico HA sobre la raíz Paracas–Topará en el valle antes del reino.',
      cultura: 'paracas',
      periodo: 'Antes de 1200 d.C.',
      material: 'Ilustración digital',
      funcion: 'Recurso educativo.',
      imagen: 'img/hist-1-prechincha.png',
      alt: 'Lámina 1: Pre-Chincha',
      procedencia: 'Láminas del proyecto HA.',
      tipo: 'ilustracion',
      categoria: 'Ilustración'
    },
    {
      id: 'PZ-009',
      nombre: 'Lámina Navegantes comerciantes',
      descripcion: 'Ilustración del tríptico HA sobre balsas, spondylus, cobre y sal.',
      cultura: 'chincha',
      periodo: '1200 — 1533 d.C.',
      material: 'Ilustración digital',
      funcion: 'Recurso educativo.',
      imagen: 'img/hist-6-navegantes.png',
      alt: 'Lámina 6: navegantes comerciantes',
      procedencia: 'Láminas del proyecto HA.',
      tipo: 'ilustracion',
      categoria: 'Ilustración'
    },
    {
      id: 'PZ-010',
      nombre: 'Tablero Ludo Chincha',
      descripcion: 'Juego educativo contemporáneo con fichas inspiradas en fauna, oficios y divinidades del valle. No es una pieza arqueológica.',
      cultura: 'chincha',
      periodo: 'Actualidad',
      material: 'Juego impreso',
      funcion: 'Recurso educativo y de difusión.',
      imagen: 'img/ludo/tablero-ludo.png',
      alt: 'Tablero del Ludo Chincha',
      procedencia: 'Proyecto HA / Colectivo Carpe Diem.',
      tipo: 'ilustracion',
      categoria: 'Juego educativo'
    }
  ],

  talleres: [
    {
      id: 'ceramica-chincha',
      nombre: 'Taller de cerámica precolombina · técnica Chincha',
      descripcion: 'Sesiones de amasado, modelado y acabado de piezas con técnica Chincha, guiadas por el Prof. Reyes Florez Vera en el Mirador El Centinela.',
      duracion: '2 horas (según la convocatoria de mayo de 2026)',
      fecha: '2026-05-17',
      horario: '3:00 — 5:00 p.m.',
      precio: 10,
      moneda: 'S/',
      capacidad: null,
      estado: 'Histórico / nueva fecha por confirmar',
      lugar: 'Mirador Turístico El Centinela, Km 185, Chincha Baja',
      fuente: 'Página de talleres HA, convocatoria mayo 2026.',
      nota: 'El costo habitual es S/ 10 con materiales. No hay cupos ni fechas futuras confirmadas en el sitio; la página es informativa.'
    }
  ],

  productos: [
    { id: 'ludo-chincha', nombre: 'Ludo Chincha', categoria: 'Juego educativo', descripcion: 'Juego de mesa con identidad chincha: fichas Jaguar, Tótem, Pez, Pelícano, Venado, Sol, Textil y Gato. Certificado Indecopi, según el proyecto.', imagen: 'img/ludo-chincha.jpg', alt: 'Ludo Chincha: tablero y fichas', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar con el equipo.' },
    { id: 'iman-centinela', nombre: 'Imán Huaca Centinela', categoria: 'Imán', descripcion: 'Imán con motivo de la Huaca Centinela.', imagen: 'img/iman-centinela.jpg', alt: 'Imán Huaca Centinela', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'iman-escudo', nombre: 'Imán Escudo Chincha', categoria: 'Imán', descripcion: 'Imán con el escudo Chincha.', imagen: 'img/iman-escudo.jpg', alt: 'Imán Escudo Chincha', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'iman-frisos', nombre: 'Imán Frisos', categoria: 'Imán', descripcion: 'Imán con grecas y frisos del valle.', imagen: 'img/iman-frisos.jpg', alt: 'Imán Frisos', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'iman-hatun-auca', nombre: 'Imán Hatun Auca', categoria: 'Imán', descripcion: 'Imán con el guerrero Hatun Auca.', imagen: 'img/iman-hatun-auca.jpg', alt: 'Imán Hatun Auca', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'llavero-jaguar', nombre: 'Llavero Jaguar', categoria: 'Llavero', descripcion: 'Llavero con motivo de jaguar; el proyecto recuerda que Chincha se asocia con “jaguar”.', imagen: 'img/llavero-jaguar.jpg', alt: 'Llavero Jaguar', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'llavero-guerrero', nombre: 'Llavero Guerrero', categoria: 'Llavero', descripcion: 'Llavero con el guerrero Hatun Auca.', imagen: 'img/llavero-guerrero.jpg', alt: 'Llavero Guerrero', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'llavero-pez', nombre: 'Llavero Pez', categoria: 'Llavero', descripcion: 'Llavero con el pez, vinculado a Urpihuachay y al mar.', imagen: 'img/llavero-pez.jpg', alt: 'Llavero Pez', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' },
    { id: 'llavero-pelicano', nombre: 'Llavero Pelícano', categoria: 'Llavero', descripcion: 'Llavero con el pelícano, ave del puerto.', imagen: 'img/llavero-pelicano.jpg', alt: 'Llavero Pelícano', precio: null, disponible: null, nota: 'Precio y disponibilidad a coordinar.' }
  ],

  proyectos: [
    {
      id: 'huancor',
      nombre: 'Jornada de limpieza de Huancor',
      descripcion: 'Faena comunitaria para limpiar y proteger la huaca de Huancor, convocada por el equipo HA.',
      objetivos: 'Retirar residuos y contribuir a la protección del sitio con participación comunitaria.',
      estado: 'Actividad documentada',
      actividades: 'Convocatoria y jornada de faena; el proyecto conserva el afiche oficial.',
      avances: 'Fotografía y afiche de la convocatoria. No se publican montos, beneficiarios ni reportes de uso.',
      imagenes: [{ src: 'img/afiche-huancor.png', alt: 'Afiche de la jornada de limpieza de Huancor' }],
      fuente: 'Página de talleres HA.'
    },
    {
      id: 'mama-cocha',
      nombre: 'Mama Cocha: el mar como madre',
      descripcion: 'Proyecto de difusión que presenta el mar chincha como madre que alimenta, de Tambo de Mora al mundo.',
      objetivos: 'Divulgar el vínculo entre el mar, la pesca y la identidad del valle.',
      estado: 'Material de difusión documentado',
      actividades: 'Póster oficial del proyecto.',
      avances: 'Póster disponible en el proyecto. No se publican montos ni resultados adicionales.',
      imagenes: [{ src: 'img/poster-mama-cocha.jpg', alt: 'Póster del proyecto Mama Cocha' }],
      fuente: 'Página de talleres HA.'
    },
    {
      id: 'identidad',
      nombre: 'Día de la Identidad Regional y carteles',
      descripcion: 'Jornada de difusión de la cultura chincha en colegios y plazas, junto con los carteles del proyecto.',
      objetivos: 'Llevar la historia del valle a la comunidad educativa.',
      estado: 'Actividad documentada',
      actividades: 'Cartel principal, cartel del proyecto y jornada por el Día de la Identidad Regional.',
      avances: 'Registro fotográfico y carteles. No se publican montos ni reportes de uso.',
      imagenes: [
        { src: 'img/dia-identidad-regional.jpg', alt: 'Día de la Identidad Regional HA' },
        { src: 'img/cartel-principal.jpg', alt: 'Cartel principal del proyecto HA' }
      ],
      fuente: 'Página de talleres HA.'
    }
  ],

  cuento: {
    titulo: 'José Maiti y la huaca',
    pdf: 'pdf/JoseMaiti_Completo.pdf',
    nota: 'Escenas construidas a partir del resumen publicado en la página del cuento. No se añaden páginas ni se modifica el relato original.',
    escenas: [
      { titulo: 'Maiti sueña', texto: 'José Maiti duerme y sueña con la huaca.', imagen: 'img/cuento-01.jpg', alt: 'Maiti duerme y sueña la huaca' },
      { titulo: 'Va al colegio', texto: 'Maiti va al colegio y recibe la bendición. El relato del proyecto lo presenta como parte de su recorrido cotidiano.', imagen: null, alt: '' },
      { titulo: 'Mira la huaca', texto: 'Maiti mira la huaca con respeto.', imagen: 'img/cuento-huaca.jpg', alt: 'Maiti mirando la huaca con respeto' },
      { titulo: 'La cueva y el collar', texto: 'Entra a la cueva, encuentra un jarrón y el collar de mullu.', imagen: null, alt: '' },
      { titulo: 'Manos que limpian', texto: 'Niñas y niños van a la huaca a limpiarla.', imagen: 'img/cuento-huaca2.jpg', alt: 'Niños yendo a la huaca a limpiarla' },
      { titulo: 'El collar protegido', texto: 'El cuento termina con el collar de mullu protegido. La enseñanza es cuidar el patrimonio y avisar al guardián, no huaquear.', imagen: 'img/cuento-fin.jpg', alt: 'Final del cuento, collar de mullu protegido' }
    ],
    preguntas: [
      { pregunta: '¿Qué hace Maiti al encontrar objetos en la huaca?', opciones: ['Los protege y avisa al guardián', 'Se los lleva a casa', 'Los vende'], correcta: 0, explicacion: 'El cuento promueve la protección del patrimonio y el aviso al guardián, no el huaqueo.' },
      { pregunta: '¿Qué objeto aparece en el relato?', opciones: ['Un collar de mullu', 'Una espada española', 'Un teléfono'], correcta: 0, explicacion: 'El resumen del proyecto menciona un jarrón y un collar de mullu.' },
      { pregunta: '¿Cuál es el mensaje principal?', opciones: ['Cuidar y limpiar las huacas', 'Huaquear para aprender', 'No visitar el patrimonio'], correcta: 0, explicacion: 'La página insiste en educación patrimonial: no huaquear, limpiar y avisar al guardián.' }
    ]
  },

  quiz: [
    { id: 'q1', cultura: 'chincha', dificultad: 'facil', pregunta: '¿Cuál fue la capital del reino Chincha?', opciones: ['La Centinela', 'Cahuachi', 'Machu Picchu', 'Chan Chan'], correcta: 0, explicacion: 'La Centinela, en Chincha Baja, es presentada por el proyecto como capital del reino.' },
    { id: 'q2', cultura: 'chincha', dificultad: 'facil', pregunta: '¿Qué dios creador aparece en la religión chincha?', opciones: ['Chinchaycamac', 'Viracocha', 'Inti', 'Pachacámac'], correcta: 0, explicacion: 'La sala Chincha menciona a Chinchaycamac como dios creador y a Urpihuachay como diosa de peces y aves.' },
    { id: 'q3', cultura: 'paracas', dificultad: 'facil', pregunta: '¿Qué cultura es conocida por sus textiles bordados y trepanaciones?', opciones: ['Paracas', 'Inca', 'Chincha', 'Topará'], correcta: 0, explicacion: 'La Sala I destaca los textiles bordados, las trepanaciones y las cabezas alargadas de Paracas.' },
    { id: 'q4', cultura: 'topara', dificultad: 'media', pregunta: '¿Dónde nació la cultura Topará?', opciones: ['En la quebrada de Topará, entre Chincha y Pisco', 'En el Cusco', 'En la Pampa de Ñoco', 'En Ecuador'], correcta: 0, explicacion: 'La Sala II la sitúa en la quebrada de Topará, entre Chincha y Pisco.' },
    { id: 'q5', cultura: 'chincha', dificultad: 'media', pregunta: '¿Qué sitio es presentado como puerto del reino Chincha?', opciones: ['Tambo de Mora', 'La Centinela', 'Huancor', 'Cerro del Gentil'], correcta: 0, explicacion: 'Tambo de Mora aparece como puerto del reino, asociado a balsas y comercio.' },
    { id: 'q6', cultura: 'inca', dificultad: 'media', pregunta: '¿Qué significa Chinchaysuyo según el proyecto?', opciones: ['El cuarto imperial que lleva el nombre de Chincha', 'El camino del pescado', 'La isla del Spondylus', 'El templo del Sol'], correcta: 0, explicacion: 'La Sala V lo llama “Cuarto Chincha”, de Carabayllo a Quito.' },
    { id: 'q7', cultura: 'chincha', dificultad: 'media', pregunta: '¿Qué producto marino fue clave en el comercio chincha?', opciones: ['El mullu / spondylus', 'El hierro', 'El trigo', 'La seda'], correcta: 0, explicacion: 'El proyecto menciona el mullu/spondylus y la ruta del Spondylus.' },
    { id: 'q8', cultura: 'nazca', dificultad: 'media', pregunta: '¿Qué cultura se asocia a los geoglifos de Pampa de Ñoco?', opciones: ['Nazca', 'Inca', 'Topará', 'Chincha'], correcta: 0, explicacion: 'La Sala III vincula la Pampa de Ñoco con la frontera norte nazca.' },
    { id: 'q9', cultura: 'paracas', dificultad: 'dificil', pregunta: '¿Quién excavó Paracas en 1925?', opciones: ['Julio C. Tello', 'Edward Lanning', 'María Reiche', 'Max Uhle'], correcta: 0, explicacion: 'La Sala I recuerda que Julio C. Tello excavó Paracas en 1925.' },
    { id: 'q10', cultura: 'topara', dificultad: 'dificil', pregunta: '¿Quién bautizó la cultura Topará en 1960?', opciones: ['Edward Lanning', 'Julio C. Tello', 'Túpac Yupanqui', 'Chinchaycapac'], correcta: 0, explicacion: 'La Sala II cita a Edward Lanning (1960) y la quebrada Topará.' },
    { id: 'q11', cultura: 'chincha', dificultad: 'dificil', pregunta: '¿Cómo se llama la deidad de peces y aves?', opciones: ['Urpihuachay', 'Chinchaycamac', 'Mama Cocha', 'Pachacámac'], correcta: 0, explicacion: 'Urpihuachay es presentada como diosa de peces y aves.' },
    { id: 'q12', cultura: 'chincha', dificultad: 'facil', pregunta: '¿Qué animal se asocia al nombre Chincha en el proyecto?', opciones: ['Jaguar', 'Cóndor', 'Venado', 'Pelícano'], correcta: 0, explicacion: 'La tienda recuerda que “Chincha significa jaguar”.' }
  ],

  referencias: [
    'Salas I–V del proyecto HA · Chincha Milenaria.',
    'Página de talleres, tienda, cuento y Mirador El Centinela del proyecto HA.',
    'OpenStreetMap, way 156689352, para la coordenada de La Centinela (consultada en 2026).',
    'Las imágenes etiquetadas como ilustración o mapa no son fotografías de piezas arqueológicas auténticas.'
  ]
};

if (typeof module !== 'undefined' && module.exports) module.exports = DATOS_MUSEO;
if (typeof window !== 'undefined') window.DATOS_MUSEO = DATOS_MUSEO;
