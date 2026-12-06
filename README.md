# 🏺 Chincha Milenaria — Museo Digital del Valle

Sitio web estático estilo arqueológico (papiro, piedra y oro) dedicado a las
**culturas del valle de Chincha, Ica — Perú**:

- **Sala I · Paracas** (`cultura-paracas.html`) — Cerro del Gentil, Pampa de Ñoco
- **Sala II · Topará** (`cultura-topara.html`) — Jahuay, Chongos, La Cumbe
- **Sala III · Nazca en Chincha** (`cultura-nazca.html`) — geoglifos de Ñoco
- **Sala IV · Reino Chincha ★** (`cultura-chincha.html`) — La Centinela, Tambo de Mora
- **Sala V · Inca en Chincha** (`cultura-inca.html`) — Centinela Inca, Qhapaq Ñan, Chinchaysuyo
- **Índice general** (`indice.html`) — mapa de todo el sitio
- **Donaciones con recompensas** (`donaciones.html`) — niveles S/ 20 / 50 / 90 / 200 / 350 que se desbloquean solos

## Ver el sitio

Solo abre `indice.html` en tu navegador. No necesita servidor ni build.

```bash
# o con un mini servidor:
npx serve .
# o:
python -m http.server
```

## Cambiar las fotos (placeholders)

Todas las imágenes actuales son temporales (`picsum.photos`).
Busca `REEMPLAZA IMAGEN` en cada HTML y pon tu foto en `/img/`.
Guía completa en `img/LEEME-IMAGENES.txt`.

## Estructura

```
indice.html  cultura-*.html  donaciones.html
css/estilos.css  js/main.js  img/
```

Hecho con HTML + CSS + JS puro. Sin dependencias.
