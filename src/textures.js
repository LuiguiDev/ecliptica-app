import * as THREE from 'three';

// Continentes como polígonos simplificados en [lon, lat] sobre proyección
// equirectangular (lon [-180,180] → x, lat [90,-90] → y).
export const CONTINENTS = [
  // América del Norte
  [
    [-169, 66], [-164, 60], [-156, 56], [-148, 60], [-140, 60], [-133, 56],
    [-129, 52], [-125, 48], [-124, 42], [-124, 37], [-120, 33], [-114, 29],
    [-110, 25], [-106, 22], [-101, 19], [-96, 16], [-92, 15], [-87, 13],
    [-83, 10], [-79, 8], [-80, 10], [-84, 13], [-88, 16], [-92, 18],
    [-97, 21], [-97, 25], [-94, 29], [-89, 30], [-84, 30], [-81, 27],
    [-80, 25], [-81, 31], [-78, 34], [-75, 38], [-74, 41], [-70, 42],
    [-68, 45], [-64, 45], [-60, 47], [-63, 50], [-66, 53], [-68, 56],
    [-72, 59], [-78, 56], [-84, 55], [-88, 57], [-91, 61], [-93, 65],
    [-90, 68], [-95, 69], [-105, 68], [-115, 69], [-125, 70], [-135, 69],
    [-148, 70], [-158, 71], [-166, 68],
  ],
  // Groenlandia
  [
    [-56, 60], [-48, 60], [-42, 63], [-38, 66], [-30, 68], [-24, 71],
    [-22, 75], [-28, 78], [-38, 80], [-48, 80], [-56, 76], [-59, 71],
    [-57, 65],
  ],
  // América del Sur
  [
    [-77, 8], [-75, 10], [-71, 12], [-66, 10], [-62, 9], [-58, 7],
    [-54, 5], [-51, 3], [-50, 0], [-46, -2], [-42, -4], [-38, -6],
    [-35, -8], [-36, -12], [-39, -16], [-41, -21], [-44, -24], [-48, -28],
    [-52, -32], [-56, -35], [-58, -39], [-62, -41], [-65, -44], [-67, -48],
    [-68, -51], [-70, -54], [-72, -51], [-73, -45], [-73, -39], [-72, -33],
    [-71, -28], [-70, -22], [-70, -18], [-74, -14], [-77, -9], [-79, -5],
    [-81, -2], [-80, 2], [-78, 5],
  ],
  // África
  [
    [-6, 35], [-10, 32], [-13, 28], [-16, 23], [-17, 18], [-17, 14],
    [-14, 10], [-10, 7], [-6, 5], [-1, 5], [3, 6], [7, 4],
    [9, 1], [11, -2], [13, -7], [12, -12], [13, -17], [14, -23],
    [15, -28], [17, -33], [20, -35], [25, -34], [28, -32], [32, -28],
    [35, -24], [36, -19], [38, -15], [40, -10], [41, -4], [42, 1],
    [45, 4], [48, 8], [51, 11], [46, 10], [43, 12], [40, 15],
    [38, 19], [36, 23], [34, 27], [32, 30], [24, 32], [15, 32],
    [10, 34], [4, 36], [-2, 35],
  ],
  // Madagascar
  [
    [45, -13], [48, -15], [48, -20], [46, -25], [44, -22], [43, -17],
  ],
  // Eurasia
  [
    [-9, 37], [-6, 36], [-1, 38], [3, 42], [7, 43], [11, 42],
    [15, 40], [18, 40], [21, 39], [23, 36], [26, 38], [29, 36],
    [33, 35], [35, 32], [35, 29], [38, 24], [41, 19], [43, 14],
    [45, 12], [50, 13], [55, 16], [58, 19], [59, 22], [57, 25],
    [52, 27], [50, 29], [54, 26], [57, 26], [61, 25], [66, 24],
    [71, 21], [73, 16], [76, 10], [78, 8], [80, 13], [83, 18],
    [87, 21], [90, 22], [93, 19], [96, 15], [98, 10], [100, 6],
    [103, 2], [105, 8], [107, 12], [109, 16], [106, 21], [110, 21],
    [114, 23], [118, 26], [121, 30], [122, 34], [120, 37], [124, 40],
    [127, 42], [131, 44], [136, 46], [140, 49], [141, 53], [137, 55],
    [142, 58], [152, 59], [156, 55], [158, 52], [156, 51], [160, 56],
    [162, 60], [170, 62], [176, 64], [178, 65], [172, 68], [160, 70],
    [150, 71], [135, 72], [115, 73], [100, 74], [85, 73], [72, 71],
    [60, 69], [48, 68], [38, 66], [30, 68], [25, 71], [18, 69],
    [13, 66], [8, 62], [5, 59], [8, 56], [5, 53], [1, 51],
    [-3, 48], [-2, 45], [-5, 44], [-9, 43], [-9, 39],
  ],
  // Nueva Guinea
  [
    [131, -1], [136, -2], [141, -3], [146, -6], [150, -10], [147, -9],
    [142, -8], [137, -6], [132, -4],
  ],
  // Australia
  [
    [114, -22], [118, -20], [122, -17], [126, -14], [130, -12], [133, -11],
    [136, -12], [137, -16], [141, -13], [142, -10], [145, -15], [148, -19],
    [151, -23], [153, -27], [152, -31], [150, -35], [147, -38], [143, -38],
    [139, -36], [135, -35], [132, -32], [129, -31], [124, -33], [119, -34],
    [115, -34], [113, -27],
  ],
];

// La Antártida va aparte porque se pinta de hielo y no lleva luces de ciudad.
const ANTARCTICA = [
  [-180, -78], [-165, -78], [-158, -77], [-150, -76], [-140, -75], [-130, -74],
  [-115, -74], [-103, -73], [-90, -73], [-80, -73], [-75, -71], [-68, -68],
  [-66, -66], [-61, -64], [-57, -63], [-60, -65], [-63, -68], [-61, -72],
  [-61, -75], [-50, -77], [-38, -78], [-30, -76], [-25, -74], [-18, -72],
  [-11, -71], [0, -70], [12, -70], [25, -70], [33, -69], [40, -69],
  [50, -67], [57, -66], [65, -67], [69, -69], [73, -70], [78, -68],
  [88, -66], [100, -66], [112, -66], [125, -66], [135, -66], [145, -67],
  [155, -69], [165, -70], [171, -72], [169, -75], [165, -77], [172, -78],
  [180, -78], [180, -90], [-180, -90],
];

// Zonas rurales o de baja población: polígonos [lon, lat] con un factor de
// supresión de luces (0 = sin efecto, 1 = totalmente apagadas).
const RURAL_ZONES = [
  // Sahara
  { f: 0.85, poly: [[-17, 15], [34, 15], [34, 31], [-17, 31]] },
  // Amazonas
  { f: 0.8, poly: [[-73, 2], [-64, 4], [-55, 1], [-48, -1], [-50, -6], [-58, -11], [-66, -11], [-72, -6]] },
  // Interior de Australia
  { f: 0.9, poly: [[115, -19], [141, -19], [141, -31], [115, -31]] },
  // Norte de Canadá y Alaska
  { f: 0.85, poly: [[-165, 62], [-140, 60], [-95, 58], [-70, 58], [-70, 76], [-165, 76]] },
  // Groenlandia
  { f: 0.95, poly: [[-60, 60], [-20, 60], [-20, 84], [-60, 84]] },
  // Siberia y norte de Rusia
  { f: 0.85, poly: [[28, 60], [178, 60], [178, 76], [28, 76]] },
  // Tibet y Asia central
  { f: 0.7, poly: [[78, 28], [100, 28], [100, 42], [78, 42]] },
  // Estepas de Kazajistán y Mongolia
  { f: 0.6, poly: [[50, 42], [87, 42], [87, 55], [50, 55]] },
  // Cuenca del Congo
  { f: 0.6, poly: [[10, -6], [30, -6], [30, 4], [12, 4]] },
  // Namibia y Botswana
  { f: 0.7, poly: [[14, -28], [24, -28], [24, -17], [14, -17]] },
  // Patagonia
  { f: 0.6, poly: [[-73, -40], [-65, -40], [-65, -54], [-73, -54]] },
  // Interior del oeste de EE. UU.
  { f: 0.55, poly: [[-120, 34], [-108, 34], [-108, 45], [-120, 45]] },
  // Desierto de Arabia
  { f: 0.7, poly: [[45, 15], [56, 15], [56, 24], [45, 24]] },
];

// Factor de densidad de luces en un punto: producto de las supresiones de
// las zonas rurales que lo contienen (1 = densidad plena).
export function densityAt(lon, lat) {
  let f = 1;
  for (const z of RURAL_ZONES) {
    if (pointInPolygon(lon, lat, z.poly)) f *= 1 - z.f;
  }
  return f;
}

const toXY = (lon, lat, w, h) => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h];

function pointInPolygon(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// Texturas procedurales de la Tierra: mapa diurno (azul + continentes verdes)
// y mapa nocturno, donde las luces de ciudad se esparcen por los continentes
// de modo que el cúmulo dibuja sus siluetas.
export function makeEarthTextures() {
  const w = 1024, h = 512;

  const day = document.createElement('canvas');
  day.width = w; day.height = h;
  const dctx = day.getContext('2d');
  dctx.fillStyle = '#1a4f9c';
  dctx.fillRect(0, 0, w, h);
  const fillPolygon = poly => {
    dctx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const [x, y] = toXY(lon, lat, w, h);
      if (i === 0) dctx.moveTo(x, y);
      else dctx.lineTo(x, y);
    });
    dctx.closePath();
    dctx.fill();
  };
  dctx.fillStyle = '#2e7d32';
  CONTINENTS.forEach(fillPolygon);
  dctx.fillStyle = '#e8f4ff';
  dctx.fillRect(0, 0, w, 28);
  fillPolygon(ANTARCTICA);

  const night = document.createElement('canvas');
  night.width = w; night.height = h;
  const nctx = night.getContext('2d');
  nctx.fillStyle = '#000000';
  nctx.fillRect(0, 0, w, h);

  const lightColors = ['#ffd9a0', '#ffc478', '#ffe9c4'];
  const drawLight = (lon, lat, bright) => {
    const [x, y] = toXY(lon, lat, w, h);
    const s = 0.45 + Math.random() * 0.65;
    nctx.fillStyle = lightColors[Math.floor(Math.random() * lightColors.length)];
    nctx.globalAlpha = bright ? 0.3 : 0.2;
    nctx.beginPath();
    nctx.arc(x, y, s * 1.9, 0, Math.PI * 2);
    nctx.fill();
    nctx.globalAlpha = bright ? 1 : 0.9;
    nctx.beginPath();
    nctx.arc(x, y, s, 0, Math.PI * 2);
    nctx.fill();
  };

  // Luces del interior: reja en lon/lat con probabilidad y jitter, atenuada
  // por la densidad de población de cada zona
  const STEP = 1.4;
  const PROB = 0.4;
  for (let lat = 88; lat > -88; lat -= STEP) {
    for (let lon = -180; lon < 180; lon += STEP) {
      const jlon = lon + (Math.random() - 0.5) * STEP;
      const jlat = lat + (Math.random() - 0.5) * STEP;
      if (Math.random() > PROB * densityAt(jlon, jlat)) continue;
      for (const poly of CONTINENTS) {
        if (pointInPolygon(jlon, jlat, poly)) {
          drawLight(jlon, jlat, false);
          break;
        }
      }
    }
  }

  // Luces costeras: cadenas de puntos a lo largo de las siluetas; la supresión
  // rural es más suave (raíz cuadrada) para no borrar el contorno continental
  for (const poly of CONTINENTS) {
    for (let i = 0; i < poly.length; i++) {
      const [lon1, lat1] = poly[i];
      const [lon2, lat2] = poly[(i + 1) % poly.length];
      const len = Math.hypot(lon2 - lon1, lat2 - lat1);
      const n = Math.max(1, Math.round(len / 1.6));
      for (let k = 0; k < n; k++) {
        const t = (k + 0.15 + Math.random() * 0.7) / n;
        const lon = lon1 + (lon2 - lon1) * t + (Math.random() - 0.5) * 0.7;
        const lat = lat1 + (lat2 - lat1) * t + (Math.random() - 0.5) * 0.7;
        if (Math.random() > Math.sqrt(densityAt(lon, lat))) continue;
        drawLight(lon, lat, true);
      }
    }
  }
  nctx.globalAlpha = 1;

  const dayTex = new THREE.CanvasTexture(day);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  const nightTex = new THREE.CanvasTexture(night);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  return { day: dayTex, night: nightTex };
}

// Mares lunares como círculos [lon, lat, radio] en grados; los alargados se
// componen de varios.
export const MARIA = [
  [-57, 30, 13], [-58, 14, 15], [-48, 2, 13], [-45, 42, 9], // Oceanus Procellarum
  [-16, 33, 18],  // Imbrium
  [17, 28, 11],   // Serenitatis
  [31, 9, 14],    // Tranquillitatis
  [59, 17, 8],    // Crisium
  [51, -8, 11],   // Fecunditatis
  [35, -15, 6],   // Nectaris
  [-17, -21, 11], // Nubium
  [-23, -10, 7],  // Cognitum
  [-39, -24, 7],  // Humorum
  [4, 13, 4],     // Vaporum
  [-36, 56, 4], [-28, 57, 4], [-20, 58, 4], [-12, 58, 4], [-4, 58, 4], // Frigoris
  [4, 57, 4], [12, 57, 4], [20, 56, 4], [28, 55, 4],
  [87, 1, 6],     // Smythii
  [86, 13, 5],    // Marginis
  [-93, -19, 5],  // Orientale
  [148, 27, 5],   // Moscoviense
  [164, -34, 5],  // Ingenii
];

// Cráteres jóvenes de material claro: Tycho, Copernicus, Kepler y Aristarchus
export const BRIGHT_CRATERS = [[-11, -43, 9], [-20, 10, 5], [-38, 8, 4], [-47, 24, 4]];

// Círculo sobre la esfera, trazado fila a fila en la proyección
// equirectangular para que no se deforme cerca de los polos.
function fillCap(ctx, lon, lat, r) {
  const { width: w, height: h } = ctx.canvas;
  const { sin, cos, acos, PI } = Math;
  const rad = PI / 180;
  const last = Math.min(h, ((90 - lat + r) / 180) * h);
  for (let y = Math.max(0, Math.floor(((90 - lat - r) / 180) * h)); y < last; y++) {
    const rowLat = 90 - ((y + 0.5) / h) * 180;
    const c = (cos(r * rad) - sin(lat * rad) * sin(rowLat * rad)) / (cos(lat * rad) * cos(rowLat * rad));
    if (c >= 1) continue;
    const half = c <= -1 ? 180 : acos(c) / rad;
    const [x] = toXY(lon - half, 0, w, h);
    for (const wrap of [-w, 0, w]) ctx.fillRect(x + wrap, y, (half / 180) * w, 1);
  }
}

// Mancha de borde suave a partir de círculos concéntricos
const SOFT_STEPS = [1.15, 1.06, 0.97, 0.88, 0.79, 0.7];
function softCap(ctx, lon, lat, r) {
  for (const k of SOFT_STEPS) fillCap(ctx, lon, lat, r * k);
}

export function makeMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e4e7f0'; // algo frío: la luz cálida del Sol lo deja en gris neutro
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(70, 70, 78, 0.05)';
  softCap(ctx, -169, -53, 34); // cuenca Polo Sur-Aitken

  // Cada paso se traza opaco en una capa aparte para que los círculos solapados
  // de un mismo mar se fundan en una sola mancha.
  const layer = document.createElement('canvas');
  layer.width = canvas.width;
  layer.height = canvas.height;
  const lctx = layer.getContext('2d');
  lctx.fillStyle = '#46464e';
  ctx.globalAlpha = 0.16;
  for (const k of SOFT_STEPS) {
    lctx.clearRect(0, 0, layer.width, layer.height);
    for (const [lon, lat, r] of MARIA) fillCap(lctx, lon, lat, r * k);
    ctx.drawImage(layer, 0, 0);
  }
  ctx.globalAlpha = 1;

  for (let i = 0; i < 420; i++) {
    const lon = Math.random() * 360 - 180;
    const lat = Math.asin(Math.random() * 2 - 1) * (180 / Math.PI);
    ctx.fillStyle = `rgba(70, 70, 78, ${0.015 + 0.03 * Math.random()})`;
    softCap(ctx, lon, lat, 1 + 6 * Math.random() ** 4);
  }
  ctx.fillStyle = 'rgba(255, 252, 244, 0.1)';
  for (const crater of BRIGHT_CRATERS) softCap(ctx, ...crater);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Sprite de texto (etiquetas 3D)
export function makeTextSprite(text, { color = '#d84bd8', fontSize = 44, italic = true } = {}) {
  const c = document.createElement('canvas');
  const ctx0 = c.getContext('2d');
  const font = `${italic ? 'italic ' : ''}600 ${fontSize}px 'Segoe UI', sans-serif`;
  ctx0.font = font;
  const w = Math.ceil(ctx0.measureText(text).width) + 20;
  c.width = w; c.height = fontSize + 24;
  const ctx = c.getContext('2d');
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 8;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 10, c.height / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, aspect: c.width / c.height };
}

// Sprite de resplandor radial para el Sol
export function makeGlowTexture(inner = 'rgba(255,230,150,1)', outer = 'rgba(255,150,40,0)') {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, 'rgba(255,200,90,0.55)');
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Resplandor de una estrella destacada en el color dado (hex)
export function makeStarGlowTexture(color) {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.12, color);
  g.addColorStop(0.35, `${color}66`);
  g.addColorStop(1, `${color}00`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Disco suave para dibujar estrellas redondas con THREE.Points
export function makeDotTexture() {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}
