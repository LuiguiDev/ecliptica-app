import { e_tilt, EclipticGeoMoon, MakeTime, SearchSunLongitude, SiderealTime, SunPosition } from 'astronomy-engine';
import { signIndexForLongitude } from './constellations.js';

export const DAY_MS = 86400000;
const MINUTE_MS = 60000;
const DEG = Math.PI / 180;

const PHASES = [
  'Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente',
  'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante',
];

// Longitud eclíptica que asoma por el este del horizonte. `gast`: tiempo
// sidéreo aparente de Greenwich en grados.
function ascendant(date, gast, { lat, lon }) {
  const { sin, cos, tan, atan2, PI } = Math;
  const obliquity = e_tilt(MakeTime(date)).tobl * DEG;
  const meridian = (gast + lon) * DEG;
  let a = atan2(cos(meridian), -(sin(meridian) * cos(obliquity) + tan(lat * DEG) * sin(obliquity)));
  // Dentro de los círculos polares la fórmula puede dar el punto que se pone.
  if (sin(a) * cos(obliquity) * cos(meridian) < cos(a) * sin(meridian)) a += PI;
  return (a / DEG + 360) % 360;
}

export function skyAt(date, place) {
  const gast = SiderealTime(date) * 15;
  const rising = place ? ascendant(date, gast, place) : null;
  const sun = SunPosition(date).elon;
  const moon = EclipticGeoMoon(date).lon;
  // En el plano de la eclíptica, la separación angular determina la fase
  // vista desde la Tierra, independientemente de la cámara de la escena.
  const phase = (moon - sun + 360) % 360;
  // Reservar las cuatro fases principales para unas 12 h a cada lado.
  const quarter = Math.round(phase / 90);
  const phaseIndex = Math.abs(phase - quarter * 90) < 6 ? 2 * quarter : 2 * Math.floor(phase / 90) + 1;
  return {
    sun, moon, gast, rising,
    solarSign: signIndexForLongitude(sun),
    lunarSign: signIndexForLongitude(moon),
    risingSign: place ? signIndexForLongitude(rising) : null,
    phase,
    phaseName: PHASES[phaseIndex % 8],
    illuminated: (1 - Math.cos(phase * Math.PI / 180)) / 2,
  };
}

// Un signo solar dura entre 29 y 32 días. Su entrada puede caer el mes anterior.
export function solarRange(year, month, sign) {
  const from = new Date(Date.UTC(year, month, 1) - 33 * DAY_MS);
  const entry = SearchSunLongitude(sign * 30, from, 66);
  const exit = SearchSunLongitude((sign + 1) % 12 * 30, entry, 33);
  return [entry.date, exit.date];
}

let lastSpan = null;

// Instantes en ms entre los que asciende el signo actual, buscados a lo sumo
// un día a cada lado. El último tramo se reutiliza mientras siga vigente.
export function risingSpan(time, place) {
  const signAt = t => signIndexForLongitude(ascendant(new Date(t), SiderealTime(new Date(t)) * 15, place));
  const sign = signAt(time);
  if (lastSpan?.place === place && lastSpan.sign === sign && time >= lastSpan.from && time < lastSpan.to) return lastSpan;
  const edge = step => {
    let inside = time;
    let outside = time + step;
    while (signAt(outside) === sign && Math.abs(outside - time) < DAY_MS) {
      inside = outside;
      outside += step;
    }
    while (Math.abs(outside - inside) > 500) {
      const mid = (inside + outside) / 2;
      if (signAt(mid) === sign) inside = mid;
      else outside = mid;
    }
    return outside;
  };
  lastSpan = { place, sign, from: edge(-MINUTE_MS), to: edge(MINUTE_MS) };
  return lastSpan;
}
