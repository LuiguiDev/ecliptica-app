import { useEffect, useState } from 'react';
import { placeLabel, searchPlaces } from './place.js';

const IDLE = { status: 'idle', results: [] };
const STATUS_TEXT = {
  loading: 'Buscando…',
  empty: 'Sin resultados',
  error: 'No se pudo buscar. Revisa la conexión, o borra el lugar para usar UTC.',
};

// Buscador de ciudades. `place` es la ciudad elegida, o null mientras se
// escribe; el campo vacío equivale a no usar ningún lugar.
export function PlaceField({ inputRef, place, onPick }) {
  const [query, setQuery] = useState(place ? placeLabel(place) : '');
  const [search, setSearch] = useState(IDLE);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const text = query.trim();
  const pending = !place && text !== '';
  const { status, results } = search;
  const visible = open && pending && status !== 'idle';

  useEffect(() => {
    inputRef.current.setCustomValidity(pending ? 'Elige un lugar de la lista' : '');
  }, [inputRef, pending]);

  useEffect(() => {
    if (!pending || text.length < 2) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      setSearch({ status: 'loading', results: [] });
      try {
        const found = await searchPlaces(text, request.signal);
        if (request.signal.aborted) return;
        setActive(0);
        setSearch({ status: found.length ? 'done' : 'empty', results: found });
      } catch {
        if (!request.signal.aborted) setSearch({ status: 'error', results: [] });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      request.abort();
      setSearch(IDLE);
    };
  }, [pending, text]);

  const pick = choice => {
    setQuery(placeLabel(choice));
    setOpen(false);
    onPick(choice);
  };

  const onKeyDown = e => {
    if (!visible) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      setOpen(false);
    } else if (results.length && e.key === 'Enter') {
      e.preventDefault();
      pick(results[active]);
    } else if (results.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive(i => (i + step + results.length) % results.length);
    }
  };

  return (
    <div className="place-field">
      <div className="place-head">
        <label htmlFor="place-input">Lugar</label>
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo · GeoNames</a>
      </div>
      <input
        ref={inputRef} id="place-input" type="text" placeholder="Ciudad" autoComplete="off" spellCheck="false"
        role="combobox" aria-autocomplete="list" aria-expanded={visible && results.length > 0} aria-controls="place-options"
        aria-activedescendant={visible && results.length ? `place-option-${active}` : undefined}
        value={query}
        onChange={e => {
          setQuery(e.target.value);
          setOpen(true);
          onPick(null);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {visible && (
        <div className="place-popup" onMouseDown={e => e.preventDefault()}>
          <p role="status">{STATUS_TEXT[status]}</p>
          <ul id="place-options" role="listbox" aria-label="Lugares encontrados">
            {results.map((r, i) => (
              <li
                key={r.id} id={`place-option-${i}`} role="option" aria-selected={i === active}
                ref={el => { if (i === active) el?.scrollIntoView({ block: 'nearest' }); }}
                onClick={() => pick(r)}
              >
                {r.name} <span>{r.region}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
