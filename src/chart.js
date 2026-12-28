import { ZODIAC } from './constellations.js';

export const FILE_NAME = 'mi-carta-astral.png';

const pad = n => String(n).padStart(2, '0');

// `date` lleva la hora local del lugar en sus campos UTC, como en el resto de la app.
export function chartCaption(date, place, detailed) {
  const day = `${pad(date.getUTCDate())} / ${pad(date.getUTCMonth() + 1)} / ${date.getUTCFullYear()}`;
  if (!detailed) return [day];
  const clock = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
  const where = [place.name, place.region?.split(', ').pop()].filter(Boolean).join(', ');
  return [`${day} · ${clock}`, where];
}

export const chartSigns = sky => ({
  sun: ZODIAC[sky.solarSign].name,
  moon: ZODIAC[sky.lunarSign].name,
  rising: ZODIAC[sky.risingSign].name,
});

// Comparte la imagen si el navegador admite archivos; si no, la descarga. Devuelve si se compartió.
export async function shareChart(blob, download, nav = navigator) {
  const data = { files: [new File([blob], FILE_NAME, { type: 'image/png' })], title: 'Mi carta astral' };
  if (nav.canShare?.(data)) {
    await nav.share(data);
    return true;
  }
  download(blob);
  return false;
}
