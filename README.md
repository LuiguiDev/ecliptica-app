# ecliptica-app

Web app (Vite + React + Three.js) que explica el movimiento aparente del Sol sobre la eclíptica y el zodiaco.

La escena muestra el Sol al centro, la Tierra orbitando la eclíptica y una flecha Tierra → Sol → constelación que indica el signo zodiacal frente al que "se ve" el Sol en cada fecha. Incluye las 12 constelaciones del zodiaco y, para contrastar, algunas que no lo son (Orión, Osa Mayor, Pléyades, Corona Boreal, Triángulo de Verano y Triángulo Austral) ubicadas en la esfera celeste a su latitud eclíptica real; un slider de fecha (día del año), control de velocidad y cámara orbital.

El botón **Capas** abre el menú "Capas y ajustes": mostrar u ocultar las constelaciones fuera del zodiaco, la inclinación (eje terrestre a 23,44°, ecuador celeste y marcas de equinoccios y solsticios en la regla de fechas) y música ambiental: el preview de 30 s de «Mudmen» (Pink Floyd) desde la API de Deezer, consultada por JSONP porque no envía cabeceras CORS.

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
```
