import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Scene from './Scene.jsx';
import { ZODIAC, MARCH_EQUINOX_DAY, sunLongitude, signIndexForLongitude, dayToDate } from './constellations.js';
import { useAmbientMusic } from './music.js';

function EyeIcon({ slashed = false }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
      <circle cx="12" cy="12" r="3" />
      {slashed && <line x1="4" y1="20" x2="20" y2="4" />}
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2L16 6l-7 4-7-4z" />
      <path d="M2 9.5l7 4 7-4" />
      <path d="M2 13l7 4 7-4" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M3 3l10 10M13 3L3 13" />
    </svg>
  );
}

function ChipIcon({ children }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const CHIP_ICONS = {
  constellations: (
    <ChipIcon>
      <path d="M4 17l5-7 5 4 6-9" />
      <g fill="currentColor">
        <circle cx="4" cy="17" r="1.4" />
        <circle cx="9" cy="10" r="1.4" />
        <circle cx="14" cy="14" r="1.4" />
        <circle cx="20" cy="5" r="1.4" />
      </g>
    </ChipIcon>
  ),
  planets: (
    <ChipIcon>
      <circle cx="12" cy="12" r="5" />
      <ellipse cx="12" cy="12" rx="10" ry="3.4" transform="rotate(-20 12 12)" />
    </ChipIcon>
  ),
  tilt: (
    <ChipIcon>
      <circle cx="12" cy="12" r="6" />
      <path d="M16.5 3.5L7.5 20.5" />
    </ChipIcon>
  ),
};

function PlayIcon({ playing, size = 22 }) {
  return playing ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <line x1="9" y1="6" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="18" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5.5v13l11-6.5z" />
    </svg>
  );
}

function LayerChip({ label, icon, on = false, disabled = false, onToggle }) {
  return (
    <button
      type="button"
      className={`chip${on ? ' is-on' : ''}`}
      aria-pressed={on}
      disabled={disabled}
      title={disabled ? 'Próximamente' : undefined}
      onClick={onToggle}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

const MUSIC_SUBTITLES = {
  idle: 'Toca para reproducir',
  paused: 'Toca para reproducir',
  loading: 'Cargando…',
  playing: 'Mudmen · Pink Floyd',
  error: 'No disponible, toca para reintentar',
};

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
// Equinoccios y solsticios (longitud solar 0°, 90°, 180° y 270°) en unidades de la regla
const SEASON_MARKS = [0, 1, 2, 3].map(k => MARCH_EQUINOX_DAY - 1 + (k * 365) / 4);

// Regla del año: marcas semanales y mensuales en unidades de día (viewBox 365).
// Las de la izquierda del pulgar van en acento y la regla funciona como progreso.
function YearRuler({ progress, seasons }) {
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
      {seasons && SEASON_MARKS.map(x => tick(x, 30, '#7fe7ff', 1))}
    </svg>
  );
}

export default function App() {
  const [day, setDay] = useState(1); // 1 de enero
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(5); // días por segundo
  const [uiVisible, setUiVisible] = useState(true);
  const [othersVisible, setOthersVisible] = useState(true);
  const [tiltVisible, setTiltVisible] = useState(false);
  const [view, setView] = useState('main'); // 'main' | 'menu'
  const music = useAmbientMusic();
  const layersBtn = useRef(null);
  const closeBtn = useRef(null);

  const sign = ZODIAC[signIndexForLongitude(sunLongitude(day))];
  const musicPlaying = music.status === 'playing';

  // Ambas vistas comparten celda en el panel para que su alto no salte; la
  // inactiva queda oculta e inerte, así que el foco se mueve tras el cambio.
  const switchView = (next, focusRef) => {
    flushSync(() => setView(next));
    focusRef.current?.focus();
  };
  const openMenu = () => {
    music.prefetch().catch(() => {});
    switchView('menu', closeBtn);
  };

  return (
    <div className="app">
      <Scene day={day} playing={playing} speed={speed} setDay={setDay} othersVisible={othersVisible} tiltVisible={tiltVisible} />

      {uiVisible ? (
        <div className="panel">
          <div className={`panel-view${view === 'main' ? '' : ' is-hidden'}`} inert={view !== 'main'}>
            <div className="panel-top">
              <h1>El movimiento<br />aparente del Sol</h1>
              <div className="panel-actions">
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
                  ref={layersBtn}
                  type="button"
                  className="icon-btn"
                  aria-label="Capas y ajustes"
                  title="Capas y ajustes"
                  onClick={openMenu}
                >
                  <LayersIcon />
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
                  <YearRuler progress={Math.floor(day) - 1} seasons={tiltVisible} />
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

          <div className={`panel-view menu-view${view === 'menu' ? '' : ' is-hidden'}`} inert={view !== 'menu'}>
            <div className="panel-top">
              <h2>Capas<br />y ajustes</h2>
              <div className="panel-actions">
                <button
                  ref={closeBtn}
                  type="button"
                  className="icon-btn"
                  aria-label="Cerrar menú"
                  title="Cerrar menú"
                  onClick={() => switchView('main', layersBtn)}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <div className="chips">
              <LayerChip
                label="Constelaciones"
                icon={CHIP_ICONS.constellations}
                on={othersVisible}
                onToggle={() => setOthersVisible(v => !v)}
              />
              <LayerChip label="Planetas" icon={CHIP_ICONS.planets} disabled />
              <LayerChip
                label="Inclinación"
                icon={CHIP_ICONS.tilt}
                on={tiltVisible}
                onToggle={() => setTiltVisible(v => !v)}
              />
            </div>

            <div className="music">
              <button
                type="button"
                className="icon-btn music-btn"
                aria-label={musicPlaying ? 'Pausar música' : 'Reproducir música'}
                title={musicPlaying ? 'Pausar música' : 'Reproducir música'}
                onClick={music.toggle}
              >
                <PlayIcon playing={musicPlaying} size={16} />
              </button>
              <div className="music-text">
                <span className="music-title">Música ambiental</span>
                <span className="music-sub" aria-live="polite">{MUSIC_SUBTITLES[music.status]}</span>
              </div>
            </div>
          </div>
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
