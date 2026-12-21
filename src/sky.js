import { EclipticGeoMoon, SearchSunLongitude, SunPosition } from 'astronomy-engine';
import { signIndexForLongitude } from './constellations.js';

export const DAY_MS = 86400000;

const PHASES = [
  'Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente',
  'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante',
];

export function skyAt(date) {
  const sun = SunPosition(date).elon;
  const moon = EclipticGeoMoon(date).lon;
  // En el plano de la eclíptica, la separación angular determina la fase
  // vista desde la Tierra, independientemente de la cámara de la escena.
  const phase = (moon - sun + 360) % 360;
  // Reservar las cuatro fases principales para unas 12 h a cada lado.
  const quarter = Math.round(phase / 90);
  const phaseIndex = Math.abs(phase - quarter * 90) < 6 ? 2 * quarter : 2 * Math.floor(phase / 90) + 1;
  return {
    sun, moon,
    solarSign: signIndexForLongitude(sun),
    lunarSign: signIndexForLongitude(moon),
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
