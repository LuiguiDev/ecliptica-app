import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Scene from './Scene.jsx';
import { SkyPanels } from './SkyPanels.jsx';
import { PlaceField } from './PlaceField.jsx';
import { ChartView } from './ChartView.jsx';
import { loadPlace, savePlace, toLocal, toUtc } from './place.js';
import { skyAt } from './sky.js';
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

function CalendarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h16v15H4zM4 10h16M8 3v4M16 3v4" />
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

const SIGN_PANELS = ['solar', 'lunar', 'ascendente'];
const SCRUB_REST_MS = 400;

function usePanelSwipe() {
  const [slide, setSlide] = useState(0);
  const [offset, setOffset] = useState(0);
  const start = useRef(null);
  const move = step => setSlide(i => Math.max(0, Math.min(i + step, SIGN_PANELS.length - 1)));

  const handlers = {
    onPointerDown(e) {
      // El control donde empieza el gesto conserva el arrastre hasta soltarlo.
      if (!e.isPrimary || e.button !== 0 || e.target.closest('input, button, label')) return;
      start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e) {
      if (start.current?.id !== e.pointerId) return;
      const dx = e.clientX - start.current.x;
      const atEdge = (slide === 0 && dx > 0) || (slide === SIGN_PANELS.length - 1 && dx < 0);
      const width = e.currentTarget.clientWidth;
      setOffset(atEdge ? 0 : Math.sign(dx) * Math.min(Math.abs(dx), width));
    },
    onPointerUp(e) {
      if (start.current?.id !== e.pointerId) return;
      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) move(-Math.sign(dx));
      start.current = null;
      setOffset(0);
    },
    onLostPointerCapture(e) {
      if (start.current?.id !== e.pointerId) return;
      start.current = null;
      setOffset(0);
    },
  };
  return { slide, setSlide, offset, handlers, move };
}

// La fecha y la hora son las del reloj del lugar elegido o, sin lugar, UTC.
function DateDialog({ date, place, focus, onApply, onClose }) {
  const [picked, setPicked] = useState(place);
  const dateRef = useRef(null);
  const placeRef = useRef(null);
  const pressedBackdrop = useRef(false);
  useEffect(() => { (focus === 'place' ? placeRef : dateRef).current.focus(); }, [focus]);
  const submit = e => {
    e.preventDefault();
    const { calendar, clock } = e.currentTarget.elements;
    onApply(calendar.valueAsNumber + clock.valueAsNumber, picked);
  };
  return (
    // Modal anclada arriba: el teclado en pantalla no la tapa ni desplaza la interfaz.
    // Solo la cierra un toque completo en el fondo: un arrastre para desplazarla no cuenta.
    <div className="date-modal"
      onPointerDown={e => { pressedBackdrop.current = e.target === e.currentTarget; }}
      onClick={e => { if (pressedBackdrop.current && e.target === e.currentTarget) onClose(); }}>
      <form className="date-view" role="dialog" aria-modal="true" aria-labelledby="date-title" onSubmit={submit}
        onKeyDown={e => { if (e.key === 'Escape') onClose(); }}>
        <div className="panel-top">
          <h2 id="date-title">Fecha, hora y lugar</h2>
          <button type="button" className="icon-btn" aria-label="Cancelar" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        {/* El lugar va primero: su lista se abre hacia abajo sin quedar bajo el teclado. */}
        <PlaceField inputRef={placeRef} place={picked} onPick={setPicked} />
        <div className="date-row">
          <label>
            Fecha
            <input ref={dateRef} type="date" name="calendar" required min="1000-01-01" max="9999-12-31"
              defaultValue={date.toISOString().slice(0, 10)} />
          </label>
          <label>
            {picked ? 'Hora local' : 'Hora UTC'}
            <input type="time" name="clock" required defaultValue={date.toISOString().slice(11, 16)} />
          </label>
        </div>
        <button type="submit" className="glass-btn">Aplicar</button>
      </form>
    </div>
  );
}

export default function App() {
  const [place, setPlace] = useState(loadPlace);
  const [time, setTime] = useState(() => toUtc(Date.UTC(new Date().getUTCFullYear(), 0, 1), place?.zone));
  const [playing, setPlaying] = useState(true);
  const [scrubbing, setScrubbing] = useState(false);
  const [daySpeed, setDaySpeed] = useState(5); // días por segundo
  const [hourSpeed, setHourSpeed] = useState(1); // horas por segundo, en el panel ascendente
  const [uiVisible, setUiVisible] = useState(true);
  const [panel, setPanel] = useState(null);
  const [othersVisible, setOthersVisible] = useState(false);
  const [tiltVisible, setTiltVisible] = useState(false);
  const [view, setView] = useState('main'); // 'main' | 'menu'
  const [dateFocus, setDateFocus] = useState(null); // null | 'date' | 'place': campo que recibe el foco al abrir
  const [chartOpen, setChartOpen] = useState(false);
  const { slide, setSlide, offset, handlers, move } = usePanelSwipe();
  const music = useAmbientMusic();
  const scrubTimer = useRef(null);
  const layersBtn = useRef(null);
  const closeBtn = useRef(null);
  const dateBtn = useRef(null);
  const chartBtn = useRef(null);

  const date = new Date(toLocal(time, place?.zone));
  const sky = skyAt(new Date(time), place);
  const setLocalTime = local => setTime(toUtc(local, place?.zone));
  const musicPlaying = music.status === 'playing';
  const running = playing && !dateFocus && !chartOpen;
  // La carta necesita el ascendente: se ofrece en su panel, ya con un lugar.
  const chartReady = Boolean(place) && SIGN_PANELS[slide] === 'ascendente';
  // La Luna avanza 13 veces más rápido que el Sol: con el panel solar abierto,
  // su flecha y su signo se ocultan mientras corre el tiempo.
  const lunarVisible = SIGN_PANELS[slide] !== 'solar' || !(running || scrubbing);
  // El ascendente da una vuelta al día: en su panel el reloj va en horas.
  const byHour = SIGN_PANELS[slide] === 'ascendente';
  const [speed, setSpeed, maxSpeed, speedUnit] = byHour
    ? [hourSpeed, setHourSpeed, 6, 'h/s']
    : [daySpeed, setDaySpeed, 90, 'días/s'];

  const scrub = () => {
    setPlaying(false);
    setScrubbing(true);
    clearTimeout(scrubTimer.current);
    scrubTimer.current = setTimeout(() => setScrubbing(false), SCRUB_REST_MS);
  };

  // Las vistas comparten celda en el panel para que su alto no salte; la
  // inactiva queda oculta e inerte, así que el foco se mueve tras el cambio.
  const switchView = (next, focusRef) => {
    flushSync(() => setView(next));
    focusRef.current?.focus();
  };
  const openMenu = () => {
    music.prefetch().catch(() => {});
    switchView('menu', closeBtn);
  };
  const closeChart = () => {
    flushSync(() => setChartOpen(false));
    chartBtn.current?.focus();
  };
  const closeDate = () => {
    flushSync(() => setDateFocus(null));
    dateBtn.current?.focus();
  };
  const applyDate = (local, nextPlace) => {
    setPlaying(false);
    setPlace(nextPlace);
    savePlace(nextPlace);
    setTime(toUtc(local, nextPlace?.zone));
    if (nextPlace) setSlide(SIGN_PANELS.length - 1);
    closeDate();
  };

  return (
    <div className="app">
      <Scene sky={sky} place={place} playing={running} speed={byHour ? speed / 24 : speed} setTime={setTime} byHour={byHour} lunarVisible={lunarVisible} othersVisible={othersVisible} tiltVisible={tiltVisible} panel={panel} />

      {dateFocus && <DateDialog date={date} place={place} focus={dateFocus} onApply={applyDate} onClose={closeDate} />}

      {chartOpen && <ChartView sky={sky} date={date} place={place} onClose={closeChart} />}

      {uiVisible ? (
        <div className="panel" ref={setPanel} inert={chartOpen || Boolean(dateFocus)} {...(view === 'main' ? handlers : {})}>
          <div className={`panel-view${view === 'main' ? '' : ' is-hidden'}`} inert={view !== 'main'}>
            <div className="panel-top">
              <h1>Sol y Luna<br />en la eclíptica</h1>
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

            <div
              className={`sky-carousel${offset ? ' is-dragging' : ''}`}
              role="region" aria-roledescription="carrusel" tabIndex={0}
              aria-label={`Signo ${SIGN_PANELS[slide]}, ${slide + 1} de ${SIGN_PANELS.length}`}
              aria-keyshortcuts="ArrowLeft ArrowRight"
              onKeyDown={e => {
                if (e.target !== e.currentTarget) return;
                if (e.key === 'ArrowRight') move(1);
                if (e.key === 'ArrowLeft') move(-1);
              }}
            >
              <div className="slide-dots" aria-hidden="true">
                {SIGN_PANELS.map((name, i) => (
                  <span key={name} className={`${name}${i === slide ? ' is-current' : ''}`} />
                ))}
              </div>
              <div className="slide-track" style={{ transform: `translateX(calc(-${slide * 100}% + ${offset}px))` }}>
                <SkyPanels time={time} date={date} sky={sky} place={place} tiltVisible={tiltVisible} setTime={setLocalTime}
                  pause={scrub} active={SIGN_PANELS[slide]} onChoosePlace={() => setDateFocus('place')} />
              </div>
            </div>
            {chartReady ? (
              <div className="chart-row">
                <button
                  type="button"
                  className="icon-btn"
                  ref={dateBtn}
                  aria-label="Elegir fecha, hora y lugar"
                  title="Elegir fecha, hora y lugar"
                  onClick={() => setDateFocus('date')}
                >
                  <CalendarIcon />
                </button>
                <button type="button" className="light-btn" ref={chartBtn} onClick={() => setChartOpen(true)}>
                  Ver mi carta →
                </button>
              </div>
            ) : (
              <div className="chart-row">
                <button type="button" className="glass-btn" ref={dateBtn} onClick={() => setDateFocus('date')}>
                  <CalendarIcon />
                  Seleccionar fecha, hora y lugar
                </button>
              </div>
            )}

            <div className="control row speed-row">
              <label>
                Velocidad: <b>{speed} {speedUnit}</b>
                <input
                  type="range"
                  min="1"
                  max={maxSpeed}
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
