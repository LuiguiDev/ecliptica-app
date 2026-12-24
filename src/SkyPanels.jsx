import { useMemo } from 'react';
import { Seasons } from 'astronomy-engine';
import { ZODIAC } from './constellations.js';
import { offsetLabel, toLocal } from './place.js';
import { DAY_MS, risingSpan, solarRange } from './sky.js';
import { BRIGHT_CRATERS, MARIA } from './textures.js';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const dateLabel = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' });
const timeLabel = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' });

const LAST_MINUTE = 24 * 60 - 1;
const HOURS = [0, 3, 6, 9, 12, 15, 18, 21, 24];
const HOUR_MARKS = HOURS.map(h => Math.min(h * 60, LAST_MINUTE));

// Círculos lunares [lon, lat, radio] vistos desde la Tierra con el norte arriba:
// en proyección ortográfica son elipses, más estrechas cuanto más cerca del limbo.
function nearSide(caps) {
  const rad = Math.PI / 180;
  return caps.flatMap(([lon, lat, r]) => {
    const x = Math.cos(lat * rad) * Math.sin(lon * rad);
    const y = -Math.sin(lat * rad);
    const z = Math.cos(lat * rad) * Math.cos(lon * rad);
    if (z <= 0) return [];
    const center = 20 * Math.cos(r * rad);
    const radius = 20 * Math.sin(r * rad);
    return (
      <ellipse
        key={`${lon},${lat}`} rx={radius * z} ry={radius}
        transform={`translate(${center * x} ${center * y}) rotate(${Math.atan2(y, x) / rad})`}
      />
    );
  });
}
const NEAR_MARIA = nearSide(MARIA);
const NEAR_CRATERS = nearSide(BRIGHT_CRATERS.map(([lon, lat, r]) => [lon, lat, r / 2]));

function MoonPhase({ sky }) {
  const width = 20 * (1 - 2 * sky.illuminated);
  return (
    <div className="moon-phase">
      <div>
        <strong>{sky.phaseName}</strong>
        <span>{Math.round(100 * sky.illuminated)} % iluminada</span>
      </div>
      <svg viewBox="-22 -22 44 44" width="40" height="40" aria-hidden="true">
        <circle r="20" fill="#e4f4ff" />
        <g fill="#4a6a96" opacity="0.6">{NEAR_MARIA}</g>
        <g fill="#fff" opacity="0.8">{NEAR_CRATERS}</g>
        <path
          transform={sky.phase > 180 ? 'scale(-1 1)' : undefined}
          fill="#192747" fillOpacity="0.92"
          d={`M0 -20 A20 20 0 0 0 0 20 A${Math.abs(width)} 20 0 0 ${width < 0 ? 1 : 0} 0 -20Z`}
        />
        <circle r="20" fill="none" stroke="#739cce" />
      </svg>
    </div>
  );
}

// Regla sobre un tramo de la fecha local, en pasos de `unit` ms.
function DateRuler({ label, valueText, date, value, min = 1, max, unit = DAY_MS, major, interval, seasons = [], pause, setTime, children }) {
  const tick = (d, height, season = false) => (
    <line
      key={`${d}-${height}`} x1={d} x2={d} y1={36 - height} y2="36"
      stroke={season ? '#7fe7ff' : d <= value ? 'var(--accent)' : '#fff'}
      strokeOpacity={season || d <= value ? 1 : height > 10 ? 0.7 : 0.35}
      vectorEffect="non-scaling-stroke"
    />
  );
  const ticks = [];
  for (let d = min; d <= max; d += interval) {
    if (!major.includes(d)) ticks.push(tick(d, 9));
  }
  return (
    <>
      <div className="ruler-track">
        <input
          type="range" min={min} max={max} step="1" value={value}
          aria-label={label} aria-valuetext={valueText}
          onPointerDown={pause}
          onChange={e => {
            pause();
            setTime(date.getTime() + (Number(e.target.value) - value) * unit);
          }}
        />
        <svg className="ruler" viewBox={`${min} 0 ${max - min} 36`} preserveAspectRatio="none" aria-hidden="true">
          {ticks}
          {major.map(d => tick(d, 20))}
          {seasons.map(d => tick(d, 32, true))}
        </svg>
      </div>
      <div className="ruler-labels" aria-hidden="true">{children}</div>
    </>
  );
}

const clockText = (ms, zone) => new Date(toLocal(ms, zone)).toISOString().slice(11, 16);

function RisingInfo({ time, place, active }) {
  // El tramo se calcula solo con el panel abierto: en los otros el tiempo corre
  // tan deprisa que habría que buscarlo de nuevo en cada fotograma.
  const span = active && risingSpan(time, place);
  return (
    <div className="rising-info">
      <strong>{span ? `${clockText(span.from, place.zone)} – ${clockText(span.to, place.zone)}` : '\u00a0'}</strong>
      <span><span className="place-name">{place.name}</span> · {offsetLabel(time, place.zone)}</span>
    </div>
  );
}

// `date` es la fecha local del lugar elegido y `time`, el instante real.
export function SkyPanels({ time, date, sky, place, tiltVisible, setTime, pause, active, onChoosePlace }) {
  const zone = place?.zone;
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const start = Date.UTC(year, 0, 1);
  const day = Math.floor((date.getTime() - start) / DAY_MS) + 1;
  const bounds = useMemo(() => Array.from({ length: 13 }, (_, i) =>
    (Date.UTC(year, i, 1) - start) / DAY_MS + 1
  ), [year, start]);
  const seasons = useMemo(() => tiltVisible
    ? Object.values(Seasons(year)).map(event => (toLocal(event.date.getTime(), zone) - start) / DAY_MS + 1)
    : [], [year, start, zone, tiltVisible]);
  const monthDays = bounds[month + 1] - bounds[month];
  const marks = [1, 5, 10, 15, 20, 25, monthDays];
  const range = useMemo(() => solarRange(year, month, sky.solarSign)
    .map(d => new Date(toLocal(d.getTime(), zone)))
    .map(d => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`).join(' – '), [year, month, zone, sky.solarSign]);
  const rulerProps = { date, pause, setTime, valueText: dateLabel.format(date) };

  return (
    <>
      <section className="sky-panel solar" aria-label="Panel solar" inert={active !== 'solar'}>
        <div className="current-sign">
          <div>
            <h2>Signo solar</h2>
            <span className="sign-name">{ZODIAC[sky.solarSign].name}</span>
          </div>
          <span className="sign-range">{range}</span>
        </div>
        <DateRuler {...rulerProps} label="Día del año" value={day} max={bounds[12] - 1}
          major={bounds.slice(0, 12)} interval={7} seasons={seasons}>
          {MONTHS.map((m, i) => <span key={m} style={{ flex: bounds[i + 1] - bounds[i] }}>{m}</span>)}
        </DateRuler>
      </section>
      <section className="sky-panel lunar" aria-label="Panel lunar" inert={active !== 'lunar'}>
        <div className="current-sign">
          <div>
            <h2>Signo lunar</h2>
            <span className="sign-name">{ZODIAC[sky.lunarSign].name}</span>
          </div>
          <MoonPhase sky={sky} />
        </div>
        <DateRuler {...rulerProps} label="Día del mes" value={date.getUTCDate()} max={monthDays}
          major={marks} interval={1}>
          {marks.map(d => <span key={d} style={{ left: `${100 * (d - 1) / (monthDays - 1)}%` }}>{d}</span>)}
        </DateRuler>
      </section>
      <section className="sky-panel ascendente" aria-label="Panel ascendente" inert={active !== 'ascendente'}>
        <div className="current-sign">
          <div>
            <h2>Signo ascendente</h2>
            <span className="sign-name">{place ? ZODIAC[sky.risingSign].name : 'Sin lugar'}</span>
          </div>
          {place
            ? <RisingInfo time={time} place={place} active={active === 'ascendente'} />
            : <button type="button" className="place-btn" onClick={onChoosePlace}>Elegir lugar</button>}
        </div>
        <DateRuler {...rulerProps} label="Hora del día" valueText={timeLabel.format(date)}
          value={date.getUTCHours() * 60 + date.getUTCMinutes()} min={0} max={LAST_MINUTE} unit={60000}
          major={HOUR_MARKS} interval={30}>
          {HOURS.map(h => <span key={h} style={{ left: `${100 * h / 24}%` }}>{h}</span>)}
        </DateRuler>
      </section>
    </>
  );
}
