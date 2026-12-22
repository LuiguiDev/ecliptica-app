# ecliptica-app

Web app (Vite + React + Three.js) que explica el movimiento aparente del Sol y la Luna sobre la eclíptica y el zodiaco.

La flecha rosa va de la Tierra al Sol y continúa hasta el signo solar. La azul nace en la Luna y termina en el signo lunar, sin atravesar la Tierra. Como la Luna avanza unas 13 veces más rápido que el Sol, con el panel solar abierto la flecha azul y el signo lunar se ocultan mientras corre la animación o se mueve la regla, y vuelven al detenerse; con el panel lunar abierto se ven siempre. Los sectores resaltados corresponden a los signos del zodiaco tropical (30° cada uno), no a los límites de las constelaciones astronómicas.

Desliza el panel hacia la izquierda para ver la Luna y hacia la derecha para volver al Sol. También puedes arrastrar con el ratón o usar las flechas del teclado con el carrusel enfocado. Si el gesto empieza sobre la regla, cambia la fecha sin cambiar de panel: la regla solar recorre el año y la lunar, los días del mes.

Ambos paneles comparten fecha y hora **UTC**. Pulsa **seleccionar fecha y hora exactas** para pausar la animación y abrir los selectores. Para consultar un nacimiento, convierte primero la hora local a UTC, ajustando también la fecha si corresponde.

Astronomy Engine calcula las longitudes eclípticas geocéntricas. El panel lunar muestra la fase, los mares y la fracción iluminada aproximada vistos desde la Tierra con el norte arriba, no desde la cámara. La escena se ve desde el norte de la eclíptica, proyecta las órbitas en ese plano y exagera tamaños y distancias para facilitar la lectura.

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
