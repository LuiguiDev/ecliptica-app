import { useEffect, useRef, useState } from 'react';
import { FILE_NAME, chartCaption, chartSigns, shareChart } from './chart.js';
import { ZODIAC } from './constellations.js';

const WIDTH = 360;
const HEIGHT = 640;
const EXPORT_SCALE = 3; // 1080 × 1920
const FONT = "'Segoe UI', system-ui, -apple-system, sans-serif";

const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

// Glifos de los signos en una caja de 48, en el orden del zodiaco.
const GLYPHS = [
  'M24 42V18c0-8-5-12-10-12s-8 5-6 10M24 18c0-8 5-12 10-12s8 5 6 10',
  `M9 6c2 9 8 13 15 13s13-4 15-13${circle(24, 30, 11)}`,
  'M10 7c9 4 19 4 28 0M10 41c9-4 19-4 28 0M18 9v30M30 9v30',
  `M9 15c8-8 23-7 31 1${circle(13, 19, 5)}M39 33c-8 8-23 7-31-1${circle(35, 29, 5)}`,
  `${circle(15, 29, 6)}M20 25c-4-8-5-19 5-19s11 10 6 20c-3 7-2 14 3 14 3 0 5-2 5-5`,
  'M6 14c4-5 8-4 8 2v18M14 16c2-6 10-7 10 0v18M24 16c2-6 10-7 10 0v14c0 5-2 9-6 12M34 22c5-4 10-1 9 5-1 7-8 11-15 12',
  'M6 40h36M6 31h12c-4-3-6-7-6-11a12 12 0 0 1 24 0c0 4-2 8-6 11h12',
  'M6 14c4-5 8-4 8 2v18M14 16c2-6 10-7 10 0v18M24 16c2-6 10-7 10 0v13c0 6 4 8 9 6M37 33l6 2-2 6',
  'M8 40L40 8M24 8h16v16M12 22l14 14',
  `M6 10c5 0 8 4 8 10v14M14 18c1-6 4-9 8-9s7 4 7 10v12c0 6-3 10-8 11${circle(35, 33, 6)}`,
  'M6 20l6-6 6 6 6-6 6 6 6-6 6 6M6 34l6-6 6 6 6-6 6 6 6-6 6 6',
  'M10 6c12 10 12 26 0 36M38 6c-12 10-12 26 0 36M9 24h30',
];

const BODIES = {
  sun: { label: 'SOL', color: '#f089e2', icon: `${circle(12, 12, 9)}M12 11.5v1` },
  moon: { label: 'LUNA', color: '#7cc4ff', icon: 'M14 3a9 9 0 1 0 7 13A8 8 0 0 1 14 3z', labelWidth: 37 },
  rising: { label: 'ASCENDENTE', color: '#9dfc9a', icon: 'M12 17V3M7 8l5-5 5 5M4 21h16', labelWidth: 92 },
};

const DUST = [
  [30, 40], [80, 100], [320, 60], [290, 130], [40, 230], [330, 250], [20, 380], [345, 400],
  [60, 600], [300, 590], [180, 20], [250, 30], [110, 45], [335, 520], [25, 500],
];

// Signo de trazo hueco con resplandor. `id` distingue su máscara en el documento.
function Glyph({ id, sign, x, y, size, color, outer, inner }) {
  const d = GLYPHS[sign];
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 48})`} filter={`url(#glow-${id})`}
      fill="none" strokeLinecap="round" strokeLinejoin="round">
      <mask id={`mask-${id}`} maskUnits="userSpaceOnUse" x="-6" y="-6" width="60" height="60">
        <path d={d} stroke="#fff" strokeWidth={outer} />
        <path d={d} stroke="#000" strokeWidth={inner} />
      </mask>
      <path d={d} stroke={color} strokeWidth={outer} mask={`url(#mask-${id})`} />
    </g>
  );
}

// Figura de la constelación dentro de la caja centrada en (cx, cy).
function Figure({ sign, cx, cy, halfX, halfY, star, line }) {
  const { stars, lines, featured } = ZODIAC[sign];
  const points = stars.map(([x, y]) => [cx + x * halfX, cy - y * halfY]);
  const main = new Set(featured.map(f => f.index));
  return (
    <g>
      {lines.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]}
          stroke="#5f86e8" strokeWidth={line} strokeOpacity="0.6" strokeLinecap="round" />
      ))}
      {points.map(([x, y], i) => main.has(i)
        ? <circle key={i} cx={x} cy={y} r={star * 1.8} fill="#fff" />
        : (
          <g key={i} fill="#fff">
            <circle cx={x} cy={y} r={star * 2.6} fillOpacity="0.12" />
            <circle cx={x} cy={y} r={star} />
          </g>
        ))}
    </g>
  );
}

function BodyLabel({ body, cx, y, size, icon, gap, spacing, width }) {
  const { label, color, icon: path } = BODIES[body];
  const left = cx - (icon + gap + width) / 2;
  return (
    <g>
      <path d={path} transform={`translate(${left} ${y - icon / 2}) scale(${icon / 24})`}
        fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x={left + icon + gap} y={y} dominantBaseline="central" fill={color} fontSize={size} fontWeight="600"
        letterSpacing={`${spacing}em`} textLength={width} lengthAdjust="spacing">{label}</text>
    </g>
  );
}

function SignCard({ body, sign, x }) {
  const cx = x + 77;
  return (
    <g>
      <rect x={x + 0.5} y="434.5" width="153" height="127" rx="22" fill="url(#chart-glass)" stroke="#fff" strokeOpacity="0.18" />
      <path d={`M${x + 22} 435.5h110`} stroke="#fff" strokeOpacity="0.2" />
      <BodyLabel body={body} cx={cx} y={451} size={11} icon={16} gap={6} spacing={0.18} width={BODIES[body].labelWidth} />
      <Figure sign={sign} cx={cx} cy={494} halfX={48} halfY={27} star={1.3} line={1.2} />
      <Glyph id={body} sign={sign} x={cx - 28} y={466} size={56} color={BODIES[body].color} outer={5.4} inner={3} />
      <text x={cx} y={549} textAnchor="middle" fontSize="21" fontWeight="700">{ZODIAC[sign].name}</text>
    </g>
  );
}

function Glow({ id, color, blur }) {
  return (
    <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
      <feDropShadow dx="0" dy="0" stdDeviation={blur} floodColor={color} />
    </filter>
  );
}

function Chart({ svgRef, sky, date, place, detailed }) {
  const caption = chartCaption(date, place, detailed);
  const signs = chartSigns(sky);
  const sunName = signs.sun;
  return (
    <svg ref={svgRef} className="chart-card" xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img" aria-label={`Carta astral: Sol en ${sunName}, Luna en ${signs.moon}, ascendente en ${signs.rising}`}
      fontFamily={FONT} fill="#fff">
      <defs>
        <radialGradient id="chart-sky" gradientUnits="userSpaceOnUse" cx="180" cy="211" r="465">
          <stop offset="0" stopColor="#3a1c4c" />
          <stop offset="0.4" stopColor="#141336" />
          <stop offset="0.78" stopColor="#060712" />
        </radialGradient>
        <linearGradient id="chart-glass" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.11" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.04" />
        </linearGradient>
        <Glow id="sun" color="rgba(240,137,226,0.85)" blur="2.1" />
        <Glow id="moon" color="#7cc4ff" blur="3.4" />
        <Glow id="rising" color="#9dfc9a" blur="3.4" />
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="url(#chart-sky)" />
      {DUST.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="1.2" fillOpacity="0.6" />)}
      <Figure sign={sky.solarSign} cx={180} cy={190} halfX={100} halfY={100} star={3.2} line={1.6} />
      <text x="180" y="59" textAnchor="middle" fontSize="17" fontWeight="600" letterSpacing="0.32em" dx="2.7">MI CARTA ASTRAL</text>
      <Glyph id="sun" sign={sky.solarSign} x={105} y={115} size={150} color="#f89ae9" outer={4.6} inner={3.4} />
      <BodyLabel body="sun" cx={180} y={316} size={14} icon={22} gap={8} spacing={0.3} width={41} />
      <text x="180" y="370" textAnchor="middle" fontSize={sunName.length > 9 ? 40 : 46} fontWeight="700" letterSpacing="-0.02em">{sunName}</text>
      <g transform="translate(0 -36)">
        <SignCard body="moon" sign={sky.lunarSign} x={20} />
        <SignCard body="rising" sign={sky.risingSign} x={186} />
      </g>
      <g textAnchor="middle" fillOpacity="0.8">
        {caption.map((line, i) => (
          // Los lugares largos reducen la letra para caber en el ancho de la carta.
          <text key={line} x="180" y={587 + 26 * i - 13 * (caption.length - 1)} fontSize={Math.min(16, 580 / line.length)}>{line}</text>
        ))}
      </g>
    </svg>
  );
}

// PNG de la carta: el SVG se rasteriza tal cual, sin recursos externos.
async function renderPng(svg) {
  const copy = svg.cloneNode(true);
  copy.setAttribute('width', WIDTH * EXPORT_SCALE);
  copy.setAttribute('height', HEIGHT * EXPORT_SCALE);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH * EXPORT_SCALE;
    canvas.height = HEIGHT * EXPORT_SCALE;
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('No se pudo generar la imagen'))), 'image/png');
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function download(blob) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = FILE_NAME;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function ChartView({ sky, date, place, onClose }) {
  const [detailed, setDetailed] = useState(true);
  const [notice, setNotice] = useState('');
  const svg = useRef(null);
  const view = useRef(null);

  useEffect(() => { view.current.focus(); }, []);

  const run = action => async () => {
    setNotice('');
    try {
      await action(await renderPng(svg.current));
    } catch (error) {
      // Cerrar la hoja de compartir no es un fallo.
      if (error.name !== 'AbortError') setNotice('No se pudo generar la imagen. Inténtalo de nuevo.');
    }
  };
  const share = async blob => {
    if (!await shareChart(blob, download)) {
      setNotice('Este navegador no permite compartir imágenes: la carta se guardó en tus descargas.');
    }
  };

  return (
    <div ref={view} tabIndex={-1} className="chart-view" role="dialog" aria-modal="true" aria-label="Mi carta astral"
      onKeyDown={e => { if (e.key === 'Escape') onClose(); }}>
      <div className="chart-column">
        <Chart svgRef={svg} sky={sky} date={date} place={place} detailed={detailed} />
        <label className="chart-toggle">
          Incluir hora y lugar
          <input type="checkbox" role="switch" checked={detailed} onChange={e => setDetailed(e.target.checked)} />
        </label>
        <p className="chart-notice" role="status">{notice}</p>
        <div className="chart-actions">
          <button type="button" className="glass-btn round" aria-label="Volver" title="Volver" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="glass-btn round" aria-label="Guardar imagen" title="Guardar imagen" onClick={run(download)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" />
            </svg>
          </button>
          <button type="button" className="light-btn" onClick={run(share)}>Compartir</button>
        </div>
      </div>
    </div>
  );
}
