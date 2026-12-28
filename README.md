# ecliptica-app

Web app (Vite + React + Three.js) que explica el movimiento aparente del Sol y la Luna sobre la eclíptica y el zodiaco, y qué signo asciende por el horizonte en cada lugar.

La flecha rosa va de la Tierra al Sol y continúa hasta el signo solar. La azul nace en la Luna y termina en el signo lunar, sin atravesar la Tierra. Como la Luna avanza unas 13 veces más rápido que el Sol, con el panel solar abierto la flecha azul y el signo lunar se ocultan mientras corre la animación o se mueve la regla, y vuelven al detenerse; con el panel lunar abierto se ven siempre. Los sectores resaltados corresponden a los signos del zodiaco tropical (30° cada uno), no a los límites de las constelaciones astronómicas.

Desliza el panel hacia la izquierda para pasar del Sol a la Luna y al ascendente, y hacia la derecha para volver. También puedes arrastrar con el ratón o usar las flechas del teclado con el carrusel enfocado. Si el gesto empieza sobre la regla, cambia la fecha sin cambiar de panel: la regla solar recorre el año; la lunar, los días del mes, y la del ascendente, las horas del día.

Los tres paneles comparten fecha y hora. Pulsa **seleccionar fecha, hora y lugar** para pausar la animación y abrir los selectores. Si eliges una ciudad, la fecha y la hora son las locales de ese lugar, con los horarios de verano de cada época; sin ciudad, son **UTC**. Para consultar un nacimiento basta con la hora local y la ciudad.

## Signo ascendente

Es el signo que asoma por el este del horizonte, así que depende de la hora y del lugar. Da una vuelta completa al día: por eso, con su panel abierto, la animación avanza en horas por segundo y la Tierra gira según la hora real. El punto verde marca la ciudad y el disco, el plano de su horizonte. La flecha verde nace donde el borde del disco corta la eclíptica por el este y termina en el signo ascendente. Se aprecia mejor inclinando la cámara, sobre todo con ciudades del hemisferio sur.

- Cuatro minutos de diferencia en la hora mueven el ascendente cerca de 1°.
- En fechas anteriores a la hora oficial de cada país, la zona horaria usa la hora solar de su ciudad de referencia y puede desviarse bastantes minutos.
- Cerca de los polos hay signos que nunca ascienden.

Las ciudades se buscan en la [API de geocodificación de Open-Meteo](https://open-meteo.com/en/docs/geocoding-api), con datos de [GeoNames](https://www.geonames.org). Es gratuita solo para uso no comercial y necesita conexión. Solo se envía el texto buscado; el lugar elegido se guarda en el navegador.

## Cálculo y escena

Astronomy Engine calcula las longitudes eclípticas geocéntricas. El panel lunar muestra la fase, los mares y la fracción iluminada aproximada vistos desde la Tierra con el norte arriba, no desde la cámara. La escena se ve desde el norte de la eclíptica, proyecta las órbitas en ese plano y exagera tamaños y distancias para facilitar la lectura.

El botón **Capas** abre el menú "Capas y ajustes": mostrar u ocultar las constelaciones fuera del zodiaco, la inclinación (eje terrestre a 23,44°, ecuador celeste y marcas de equinoccios y solsticios en la regla de fechas) y música ambiental: el preview de 30 s de «Mudmen» (Pink Floyd) desde la API de Deezer, consultada por JSONP porque no envía cabeceras CORS.

## Logo monocromático

En `public/` hay dos versiones monocromáticas del logo (PNG de 200 × 200 px con las esquinas transparentes). La app todavía no las usa; están disponibles para cuando hagan falta:

- `logo-mono-fondo-blanco.png`: figuras negras y anillo gris sobre fondo blanco.
- `logo-mono-fondo-negro.png`: figuras blancas y anillo gris sobre fondo negro.

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
```
