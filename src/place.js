const SEARCH_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const STORAGE_KEY = 'ecliptica.place';

const formats = new Map();
function formatFor(zone) {
  if (!formats.has(zone)) {
    formats.set(zone, new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    }));
  }
  return formats.get(zone);
}

// La zona viene de fuera (red o almacenamiento) y el navegador puede no conocerla.
function isValid(place) {
  try {
    formatFor(place.zone);
    return Number.isFinite(place.lat) && Number.isFinite(place.lon) && Boolean(place.zone && place.name);
  } catch {
    return false;
  }
}

// Desfase en ms respecto a UTC, con los horarios de verano de cada época.
export function offsetAt(ms, zone) {
  if (!zone) return 0;
  const p = Object.fromEntries(formatFor(zone).formatToParts(Math.floor(ms)).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

// La hora local se representa como un instante cuyos campos UTC son los del
// reloj del lugar. Sin zona, ambas coinciden.
export const toLocal = (ms, zone) => ms + offsetAt(ms, zone);

export function toUtc(local, zone) {
  const a = local - offsetAt(local, zone);
  const b = local - offsetAt(a, zone);
  // Si el adelanto del reloj se salta esa hora, se pasa a la siguiente válida.
  return offsetAt(b, zone) === offsetAt(a, zone) ? b : Math.max(a, b);
}

export function offsetLabel(ms, zone) {
  const minutes = Math.round(offsetAt(ms, zone) / 60000);
  const abs = Math.abs(minutes);
  const rest = abs % 60 ? `:${String(abs % 60).padStart(2, '0')}` : '';
  return minutes ? `UTC${minutes < 0 ? '−' : '+'}${Math.floor(abs / 60)}${rest}` : 'UTC';
}

export const placeLabel = ({ name, region }) => [name, region].filter(Boolean).join(', ');

export async function searchPlaces(text, signal) {
  const res = await fetch(`${SEARCH_URL}?count=5&language=es&name=${encodeURIComponent(text)}`, { signal });
  if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`);
  const { results = [] } = await res.json();
  // El municipio solo se añade para distinguir lugares homónimos.
  const region = r => [r.admin1, r.country].filter(Boolean).join(', ');
  const isTwin = r => results.some(o => o !== r && o.name === r.name && region(o) === region(r));
  return results.map(r => ({
    id: r.id,
    name: r.name,
    region: [isTwin(r) && r.admin2, region(r)].filter(Boolean).join(', '),
    lat: r.latitude,
    lon: r.longitude,
    zone: r.timezone,
  })).filter(isValid);
}

export function loadPlace() {
  try {
    const place = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return place && isValid(place) ? place : null;
  } catch {
    return null;
  }
}

export function savePlace(place) {
  try {
    if (place) localStorage.setItem(STORAGE_KEY, JSON.stringify(place));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sin almacenamiento disponible, el lugar dura lo que dure la sesión.
  }
}
