# ecliptica-app

Web app 3D (Vite 8 + React 19 + Three.js / React Three Fiber) que muestra el movimiento aparente del Sol y la Luna sobre la eclíptica y el signo ascendente según fecha, hora y lugar.

## Comandos

- `npm run dev` – servidor de desarrollo (`http://localhost:5173`)
- `npm run lint` – oxlint
- `npm test` – pruebas unitarias con `node --test` (`src/chart.test.js`)
- `npm run build` – build de producción

Ejecuta `npm test`, `npm run lint` y `npm run build` antes de cerrar un cambio.

## Estructura

- `src/App.jsx` – estado principal, panel inferior con carrusel, menú de capas y `DateDialog`
- `src/SkyPanels.jsx` – paneles Solar, Lunar y Ascendente, fase lunar y `DateRuler`
- `src/ChartView.jsx` – vista de carta astral 9:16 en SVG y exportación PNG (`1080 × 1920`)
- `src/PlaceField.jsx` / `src/place.js` – búsqueda de ciudades (Open-Meteo / GeoNames) y zonas horarias
- `src/Scene.jsx` – escena 3D (Sol, Tierra, Luna, horizonte local, eclíptica, constelaciones)
- `src/constellations.js` / `src/sky.js` / `src/textures.js` / `src/chart.js` – catálogo J2000, cálculos astronómicos, texturas procedurales y lógica pura de la carta
- `src/index.css` – estilos de la interfaz y breakpoints móviles

## Diseño e identidad visual

Antes de diseñar o modificar cualquier elemento de interfaz, sigue [docs/manual-de-marca.md](docs/manual-de-marca.md): define la paleta *liquid-glass* y los acentos semánticos (solar, lunar, ascendente), la jerarquía de botones (`.light-btn`, `.glass-btn`, `.icon-btn`), la alineación entre vistas (`--row-bottom`, `--row-inset`), el comportamiento con teclado móvil y el checklist de verificación (`390 × 844`, `320 × 568`, `640 × 360` y textos largos).
