import { useMemo } from 'react';
import { Seasons } from 'astronomy-engine';
import { ZODIAC } from './constellations.js';
import { DAY_MS, solarRange } from './sky.js';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const dateLabel = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' });

function MoonPhase({ sky }) {
  const width = 20 * (1 - 2 * sky.illuminated);
  return (
    <div className="moon-phase">
      <div>
        <strong>{sky.phaseName}</strong>
        <span>{Math.round(100 * sky.illuminated)} % iluminada</span>
      </div>
      <svg viewBox="-22 -22 44 44" width="40" height="40" aria-hidden="true">
        <circle r="20" fill="#192747" stroke="#739cce" />
        <path
          transform={sky.phase > 180 ? 'scale(-1 1)' : undefined}
          fill="#e4f4ff"
          d={`M0 -20 A20 20 0 0 1 0 20 A${Math.abs(width)} 20 0 0 ${width < 0 ? 1 : 0} 0 -20Z`}
        />
        <g fill="#5376a0" opacity="0.27">
          <circle cx="-8" cy="-6" r="5" />
          <circle cx="5" cy="-10" r="3" />
          <circle cx="8" cy="4" r="6" />
          <circle cx="-5" cy="10" r="3" />
        </g>
      </svg>
    </div>
  );
}

function DateRuler({ label, date, day, days, major, interval, seasons = [], pause, setTime, children }) {
  const tick = (d, height, season = false) => (
    <line
      key={`${d}-${height}`} x1={d} x2={d} y1={36 - height} y2="36"
      stroke={season ? '#7fe7ff' : d <= day ? 'var(--accent)' : '#fff'}
      strokeOpacity={season || d <= day ? 1 : height > 10 ? 0.7 : 0.35}
      vectorEffect="non-scaling-stroke"
    />
  );
  const ticks = [];
  for (let d = 1; d <= days; d += interval) {
    if (!major.includes(d)) ticks.push(tick(d, 9));
  }
  return (
    <>
      <div className="ruler-track">
        <input
          type="range" min="1" max={days} step="1" value={day}
          aria-label={label} aria-valuetext={dateLabel.format(date)}
          onPointerDown={pause}
          onChange={e => {
            pause();
            setTime(date.getTime() + (Number(e.target.value) - day) * DAY_MS);
          }}
        />
        <svg className="ruler" viewBox={`1 0 ${days - 1} 36`} preserveAspectRatio="none" aria-hidden="true">
          {ticks}
          {major.map(d => tick(d, 20))}
          {seasons.map(d => tick(d, 32, true))}
        </svg>
      </div>
      <div className="ruler-labels" aria-hidden="true">{children}</div>
    </>
  );
}

export function SkyPanels({ date, sky, tiltVisible, setTime, pause, active }) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const start = Date.UTC(year, 0, 1);
  const day = Math.floor((date.getTime() - start) / DAY_MS) + 1;
  const bounds = useMemo(() => Array.from({ length: 13 }, (_, i) =>
    (Date.UTC(year, i, 1) - start) / DAY_MS + 1
  ), [year, start]);
  const seasons = useMemo(() => tiltVisible
    ? Object.values(Seasons(year)).map(event => (event.date.getTime() - start) / DAY_MS + 1)
    : [], [year, start, tiltVisible]);
  const monthDays = bounds[month + 1] - bounds[month];
  const marks = [1, 5, 10, 15, 20, 25, monthDays];
  const range = useMemo(() => solarRange(year, month, sky.solarSign)
    .map(d => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`).join(' – '), [year, month, sky.solarSign]);
  const rulerProps = { date, pause, setTime };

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
        <DateRuler {...rulerProps} label="Día del año" day={day} days={bounds[12] - 1}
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
        <DateRuler {...rulerProps} label="Día del mes" day={date.getUTCDate()} days={monthDays}
          major={marks} interval={1}>
          {marks.map(d => <span key={d} style={{ left: `${100 * (d - 1) / (monthDays - 1)}%` }}>{d}</span>)}
        </DateRuler>
      </section>
    </>
  );
}
