import { useState } from 'react';
import Scene from './Scene.jsx';
import { ZODIAC, sunLongitude, signIndexForLongitude, dayToDate } from './constellations.js';

function EyeIcon({ slashed = false }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
      {slashed && <line x1="4" y1="20" x2="20" y2="4" />}
    </svg>
  );
}

function ConstellationIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 18l5-7 6 3 5-8" />
      <g fill="currentColor" stroke="none">
        <circle cx="4" cy="18" r="2" />
        <circle cx="9" cy="11" r="2" />
        <circle cx="15" cy="14" r="2" />
        <circle cx="20" cy="6" r="2" />
      </g>
    </svg>
  );
}

function PlayIcon({ playing }) {
  return playing ? (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <line x1="9" y1="6" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="18" />
    </svg>
  ) : (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  );
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// Regla del año: marcas semanales y mensuales en unidades de día (viewBox 365).
// Las de la izquierda del pulgar van en acento y la regla funciona como progreso.
function YearRuler({ progress }) {
  const bounds = [0];
  for (const d of MONTH_DAYS) bounds.push(bounds[bounds.length - 1] + d);
  const major = new Set(bounds.slice(1, 12));
  const minor = [];
  for (let x = 7; x < 365; x += 7) if (!major.has(x)) minor.push(x);
  const accent = '#f089e2';
  // El pulgar (4 px) recorre 4 px menos que el ancho del input: su centro va de 2 a W-2.
  // Compensamos desplazando cada marca 2·(1 − d/365) unidades para que tocar la marca
  // de un día seleccione ese día en cualquier ancho de pantalla.
  const pos = x => x + 2 * (1 - x / 365);
  const tick = (x, h, color, opacity) => (
    <line key={`${x}-${h}`} x1={pos(x)} x2={pos(x)} y1={36 - h} y2={36} stroke={color} strokeOpacity={opacity} strokeWidth={1} vector-effect="non-scaling-stroke" />
  );
  return (
    <svg className="ruler" viewBox="0 0 367 36" preserveAspectRatio="none" aria-hidden="true">
      {minor.map(x => tick(x, 8, '#ffffff', 0.28))}
      {bounds.slice(1).map(x => tick(x, 18, '#ffffff', 0.65))}
      <g>
        {minor.filter(x => x <= progress).map(x => tick(x, 8, accent, 0.9))}
        {bounds.slice(1).filter(x => x <= progress).map(x => tick(x, 18, accent, 0.9))}
      </g>
    </svg>
  );
}

export default function App() {
  const [day, setDay] = useState(1); // 1 de enero
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(5); // días por segundo
  const [uiVisible, setUiVisible] = useState(true);
  const [othersVisible, setOthersVisible] = useState(true);

  const sign = ZODIAC[signIndexForLongitude(sunLongitude(day))];
  const othersLabel = othersVisible ? 'Ocultar otras constelaciones' : 'Mostrar otras constelaciones';

  return (
    <div className="app">
      <Scene day={day} playing={playing} speed={speed} setDay={setDay} othersVisible={othersVisible} />

      {uiVisible ? (
        <div className="panel">
          <div className="panel-top">
            <h1>El movimiento<br />aparente del Sol</h1>
            <div className="panel-actions">
              <button
                type="button"
                className={`icon-btn others-btn${othersVisible ? ' is-on' : ''}`}
                aria-label={othersLabel}
                aria-pressed={othersVisible}
                title={othersLabel}
                onClick={() => setOthersVisible(v => !v)}
              >
                <ConstellationIcon />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="Ocultar interfaz"
                title="Ocultar interfaz"
                onClick={() => setUiVisible(false)}
              >
                <EyeIcon slashed />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label={playing ? 'Pausar' : 'Reproducir'}
                title={playing ? 'Pausar' : 'Reproducir'}
                onClick={() => setPlaying(p => !p)}
              >
                <PlayIcon playing={playing} />
              </button>
            </div>
          </div>

          <div className="current-sign">
            <span className="sign-name">{sign.name}</span>
            <span className="sign-range">{sign.range}</span>
          </div>

          <div className="control">
            <div className="date-row">
              <span>Fecha</span>
              <b>{dayToDate(Math.floor(day))}</b>
            </div>
            <div className="date-slider">
              <div className="ruler-track">
                <input
                  type="range"
                  min="1"
                  max="365"
                  step="1"
                  value={Math.floor(day)}
                  aria-label="Día del año"
                  onPointerDown={() => setPlaying(false)}
                  onChange={e => {
                    setPlaying(false);
                    setDay(Number(e.target.value));
                  }}
                />
                <YearRuler progress={Math.floor(day) - 1} />
              </div>
              <div className="months" aria-hidden="true">
                {MONTHS.map(m => <span key={m}>{m}</span>)}
              </div>
            </div>
          </div>

          <div className="control row speed-row">
            <label>
              Velocidad: <b>{speed} días/s</b>
              <input
                type="range"
                min="1"
                max="90"
                step="1"
                value={speed}
                onChange={e => setSpeed(Number(e.target.value))}
              />
            </label>
          </div>

          <p className="hint">Arrastra para rotar la vista · rueda para acercar</p>
        </div>
      ) : (
        <button
          type="button"
          className="icon-btn show-ui-btn"
          aria-label="Mostrar interfaz"
          title="Mostrar interfaz"
          onClick={() => setUiVisible(true)}
        >
          <EyeIcon />
        </button>
      )}
    </div>
  );
}
