# Manual de marca · Eclíptica

Guía de identidad visual, decisiones de diseño y reglas operativas de `ecliptica-app` (*Sol y Luna en la eclíptica*). Sirve como referencia única para nuevas maquetas en **Claude Design** e implementaciones con **Devin**, evitando las correcciones post-uso que aparecieron en el historial del repositorio.

---

## 1. Esencia, nombre y tono

- **Concepto:** planetario de bolsillo *liquid-glass*. Rigor astronómico (`astronomy-engine`, catálogo J2000, trazos IAU) envuelto en una interfaz táctil translúcida que cede el protagonismo al cielo 3D.
- **Nombre oficial:** *Sol y Luna en la eclíptica* (`index.html`, `manifest.json`), nombre corto **Eclíptica**.
- **Principios:**
  1. **Cielo primero:** la interfaz flota sobre la escena, se oculta con un toque (botón de ojo) y evita adornos o bordes pesados.
  2. **Un acento por cuerpo celeste:** rosa para Sol, azul para Luna y verde para Ascendente conectan la flecha 3D, el panel y la carta astral.
  3. **Continuidad espacial:** los controles principales viven en la misma zona inferior en todas las vistas.
- **Voz y microcopy:** español neutro, directo y breve en segunda persona (*«Toca para reproducir»*, *«Ver mi carta →»*, *«Arrastra para rotar la vista»*). Usar signos tipográficos reales (`…`, `·`, `–`, `→`) y cero emojis en la interfaz.

---

## 2. Logotipo e isotipo

- **Fuente vectorial:** `public/logo.svg` (`viewBox="0 0 64 64"`), también rasterizado en los iconos PWA (`public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`).
- **Anatomía:**
  - Dial circular oscuro (`#151d36 → #0b1020 → #070a13`) con borde metálico sutil hacia violeta (`#64748b → #94a3b8 → #c084fc`).
  - Sol dorado centrado (`#fdf4cb → #e5cb74 → #bfa14e`) y Tierra azul abajo a la izquierda (`#95b8d9 → #35537a → #1a2942`).
  - Dos líneas de proyección desde la Tierra hacia el cuadrante superior derecho rematadas por un arco eclíptico magenta neón (`#d946ef` con filamento `#f5d0fe`).
- **Splash screen (`index.html`):** fondo `#0b1437` con campo estelar SVG en mosaico y `logo.svg` centrado a `160 × 160 px`.

---

## 3. Paleta de color y superficies

### Fondos cósmicos y superficies

| Rol | Valor actual | Uso |
| --- | --- | --- |
| Espacio base | `#050510` | Escena 3D, `html/body`, `theme-color` |
| Carta astral | `#060712` + radial `#3a1c4c → #141336 → #060712` | Vista `ChartView` y tarjeta 9:16 |
| Splash / PWA | `#0b1437` | Pantalla de carga y `manifest.json` |
| Modal fecha/lugar | `rgba(14, 14, 36, 0.96)` (borde `rgba(140,140,220,0.3)`) | `.date-view` sobre overlay `rgba(3,3,12,0.6)` + `blur(3px)` |
| Popup ciudades | `#15152c` | Lista desplegable `.place-popup` |
| **Liquid-glass (panel móvil)** | `linear-gradient(160deg, rgba(255,255,255,0.13), rgba(255,255,255,0.05))` | `border: 1px solid rgba(255,255,255,0.18)`, `backdrop-filter: blur(28px) saturate(170%)`, `box-shadow: inset 0 1px 0 rgba(255,255,255,0.25), 0 24px 60px rgba(0,0,0,0.45)` |
| **Liquid-glass (botón `.glass-btn`)** | `linear-gradient(160deg, rgba(255,255,255,0.11), rgba(255,255,255,0.04))` | Borde `rgba(255,255,255,0.18)`, `inset 0 1px 0 rgba(255,255,255,0.2)` |
| **CTA principal (`.light-btn`)** | Fondo `#ffffff`, texto `#0a0b16` | Acción única principal (*«Ver mi carta →»*, *«Compartir»*) |

### Acentos semánticos y escena 3D

| Cuerpo / elemento | UI (`src/index.css`) | Carta (`src/ChartView.jsx`) | Escena 3D (`src/Scene.jsx`) |
| --- | --- | --- | --- |
| **Solar** | `#f089e2` | `#f089e2` (etiqueta), `#f89ae9` (glifo) | `#ff5cf0` (sector/trazos), `#ff8ef2` (título) |
| **Lunar** | `#79c5ff` | `#7cc4ff` | `#65bcff` (`MOON_COLOR`) |
| **Ascendente** | `#9dff9a` | `#9dfc9a` | `#5cff6a` (`RISING_COLOR`) |
| **Inclinación / estaciones** | `#7fe7ff` | — | `#7fe7ff` (`TILT_COLOR`) |
| **Zodiaco / otras constelaciones** | — | `#5f86e8` (trazos carta) | `#7f7fd4` (zodiaco) / `#4fbfa8` (fuera del zodiaco) |
| **Estrellas destacadas** | — | `#ffffff` | `#5cb8ff` (O/B/A/F/G) / `#ff9a3c` (K/M) |

### Inconsistencias conocidas (pendientes de unificar en código)

1. **Tres tonos por cuerpo celeste:** los acentos difieren ligeramente entre `src/index.css`, `src/ChartView.jsx` y `src/Scene.jsx`. Conviene centralizar tokens base en `:root` y documentar la variante saturada para 3D.
2. **Regla global legacy `button { background: #d23bd2; }` (`src/index.css:276`):** hace que cualquier botón nuevo sin clase herede magenta sólido (causó el ajuste del botón *Aplicar* en el PR #7). En nuevas pantallas usar siempre `.light-btn`, `.glass-btn` o `.icon-btn`.
3. **Brecha escritorio vs. móvil:** el panel de escritorio mantiene el estilo v1 (`rgba(10,10,30,0.78)`, `border-radius: 14px`, `h1` en `#ffd97a`), mientras el móvil usa *liquid-glass* (`32px`, `h1` blanco 62% en mayúsculas). El lenguaje de referencia para nuevas vistas es el **liquid-glass móvil**.
4. **Fondos oscuros casi idénticos:** `#050510` (escena), `#060712` (carta) y `#0b1437` (splash). Usar `#050510` para toda vista de la app y reservar `#0b1437` solo para el splash/PWA.

---

## 4. Tipografía y componentes

- **Familia:** `'Segoe UI', system-ui, -apple-system, sans-serif`. No añadir fuentes remotas: la exportación SVG → PNG de la carta astral (`1080 × 1920`) depende de renderizar sin recursos externos.

| Rol | Tamaño | Peso | Tracking | Color | Notas |
| --- | --- | --- | --- | --- | --- |
| Título de panel (móvil) | `13 px` (`12 px` en `≤370px`) | `500` | `0.10 em` | `rgba(255,255,255,0.62)` | Mayúsculas, 2 líneas fijas |
| Etiqueta de signo (`h2`) | `11 px` | `600` | `0.12 em` | `#c5c5df` | Mayúsculas (`SIGNO SOLAR / LUNAR / ASCENDENTE`) |
| Nombre del signo | `30 px` (`23 px` en `≤370px` / landscape) | `650` | `-0.02 em` | `var(--accent)` | `line-height: 1.15` |
| Dato secundario | `12–13 px` | `400 / 600` | normal | `#d6c2e7` / `#b6cbe8` / `#b9d8c0` | Rango solar, fase lunar o tramo horario + ciudad |
| Etiquetas de la regla | `10 px` | `400` | `0.02 em` | `#b9b9d4` | Meses proporcionales, días o horas (`0–24`) |
| Carta astral — cabecera | `17 px` | `600` | `0.32 em` | `#ffffff` | `MI CARTA ASTRAL` |
| Carta astral — signo solar | `46 px` (`40 px` si `>9` car.) | `700` | `-0.02 em` | `#ffffff` | Tarjetas Luna/Ascendente: `21 px / 700`; pie dinámico `min(16, 580 / len)` |

### Reglas de componentes

- **Panel inferior móvil:** `left/right: 12px`, `bottom: calc(16px + env(safe-area-inset-bottom))`, `border-radius: 32px`, `padding: 18px 22px` (`16px 18px` en `≤800px` de alto), `max-height: 56%`. Los indicadores `.slide-dots` van **encima** del título del signo; la regla queda pegada (`12px`) a la fila de botones.
- **Jerarquía de botones (fila de `44 px`, `gap: 8px`):**
  - `.light-btn` (píldora blanca, `radius: 26px`): máximo **uno por vista** para el CTA principal.
  - `.glass-btn` (píldora cristal, `radius: 26px`): acciones secundarias y confirmación (*Seleccionar fecha, hora y lugar*, *Aplicar*).
  - `.icon-btn` (círculo `44 × 44 px` móvil / `40 px` escritorio / `36 px` en `≤370px`): acciones rápidas con icono.
- **Menú Capas y ajustes:** comparte celda `grid-area: 1 / 1` con la vista principal para que el panel no cambie de altura. Chips de `92 px` con `border-radius: 22px` (activo: `rgba(240,137,226,0.2)` + borde `#f089e2`); tarjeta de música con el mismo radio y superficie.
- **Regla de tiempo (`DateRuler`):** pista de `36 px` con SVG `non-scaling-stroke` y pulgar vertical blanco `4 × 36 px` con halo `var(--thumb-glow)`. Arrastrar sobre la regla pausa la animación sin cambiar de panel.
- **Modal de fecha, hora y lugar (`DateDialog`):** anclada arriba (`padding-top: min(8vh, 96px)`), `border-radius: 18px`, `padding: 24px 22px`, `gap: 22px`. El campo *Lugar* va primero con dropdown hacia abajo para que el teclado móvil no lo tape; se cierra solo con un toque completo en el fondo (`pointerdown` + `click`), `Escape` o `✕`.
- **Carta astral (`ChartView`):** relación `9:16` (`360 × 640`, exportada a `3× = 1080 × 1920`), ancho mínimo legible `240 px` en landscape. Su fila inferior de botones se alinea exactamente con la del panel mediante `--row-bottom` y `--row-inset`.

### Auditoría de consistencia en espaciados y radios (`src/index.css`)

**Veredicto: consistencia parcial.** Los controles táctiles sí convergen a múltiplos de `4 px`, pero contenedores, paddings y radios acumulan valores ajustados «a ojo» entre PRs:

- **Consistente (mantener):** `gap: 8px` es el ritmo dominante (10 usos en filas de botones, puntos del carrusel, iconos y labels); altura táctil fija de `44 px` en `.icon-btn`, `.chart-row` y `.chart-actions` (`36 px` en regla, música y `≤370px`); alineación exacta entre panel y carta mediante `--row-bottom` y `--row-inset`.
- **Inconsistente (normalizar en futuras vistas):**
  - **11 valores distintos de `gap`:** `2, 4, 5, 8, 10, 12, 14, 16, 18, 22 px` (varios separados por solo `2 px`).
  - **Paddings casi iguales pero dispares:** panel escritorio (`18px 20px`), móvil (`18px 22px`), compacto (`16px 18px`) y modal (`24px 22px`).
  - **10 valores distintos de `border-radius`:** `2, 6, 8, 12, 14, 18, 22, 24, 26, 32 px` (`22 / 24 / 26 px` difieren solo en `2 px`).
  - **Altura de «Aplicar»:** `.date-view button[type='submit']` usa `min-height: 46px` frente a `44 px` en el resto de botones.
- **Escala objetivo (base `4 px`):** espaciados `4 / 8 / 12 / 16 / 20 / 24 px`; radios `12` (inputs), `18` (modal), `24` (chips/carta), `32` (panel) y `999px` (píldoras).

---

## 5. Cómo evolucionó el diseño

1. **Base astronómica (24–26 nov 2026 · `7581bee`, PR #1):** escena 3D sobre `#050510`, constelaciones J2000 reales con estrellas destacadas azul/naranja y panel técnico clásico arriba a la izquierda (`#ffd97a`, `14px`, botones `#d23bd2`).
2. **Adopción de liquid-glass móvil (27–29 nov · `b2d3a47`, PR #2, PR #3, `525442a`):** el panel baja como tarjeta flotante `32px` con `blur(28px)`, nacen los botones redondos, la regla SVG con pulgar neón y el encuadre cenital con el Sol en el tercio superior. Luis ajusta manualmente (`525442a`) el tracking (`0.26em → 0.10em`), iguala textos a `15px` y alinea signo y rango en horizontal.
3. **Sistema tri-panel e identidad (3–24 dic · `ca1f5d3`, `8cf34f8`, `ee9a637`, `b946d6d`):** se consolidan los 3 acentos (solar, lunar, ascendente), el carrusel deslizable, el menú de Capas con chips `22px`, el nuevo `logo.svg`, el splash estelar y el manifest PWA.
4. **Carta astral y pulido post-uso (25–26 dic · PR #4 → PR #5 → PR #6 → PR #7):** tras crear la carta 9:16 (PR #4), usarla en móvil disparó tres PRs seguidos de corrección:
   - **PR #5:** reducir el glifo solar (`180 → 150`, texto `52 → 46`), alinear la fila de botones de la carta con la del panel, convertir el enlace de fecha en `.glass-btn` con icono y escalar lugares largos.
   - **PR #6:** mover los puntos del carrusel arriba del título y reducir la separación entre regla y botones (`43px → 12px`).
   - **PR #7:** sacar el formulario de fecha del panel inferior a una modal anclada arriba (evitar brinco del teclado), poner *Lugar* primero, dar más aire (`gap: 16 → 22px`) y cambiar *Aplicar* del magenta heredado a `.glass-btn`.

---

## 6. Cómo reducir correcciones (Claude Design → Devin)

### Patrones de retrabajo observados

- **Fugas de estilos globales:** `button { background: #d23bd2 }` obligó a rehacer el estilo de *Aplicar* (PR #7).
- **Falta de restricciones de móvil real en la maqueta:** teclado virtual (PR #7), pantallas `≤370px` con inputs recortados (PR #7), landscape `640 × 360` (PR #4) y textos largos (PR #5).
- **Desalineación entre pantallas hermanas:** altura y posición de la fila de botones entre el panel y `ChartView` (PR #5).
- **Jerarquía y aire ajustados tras probar con el pulgar:** orden de indicadores/regla (PR #6), tamaño del glifo solar (PR #5) y `gap` de la modal (PR #7).

### Checklist antes de aprobar maqueta o PR de UI

- [ ] Usa solo clases de botón del sistema (`.light-btn` para CTA único, `.glass-btn` para secundario/confirmar, `.icon-btn` para iconos); ningún botón hereda `#d23bd2`.
- [ ] Respeta los 3 acentos (`#f089e2`, `#79c5ff`, `#9dff9a`) y radios (`32px` panel, `26px` píldora, `24px` carta, `22px` chip, `18px` modal).
- [ ] Si hay fila de acciones inferior, mide `44px` (`gap: 8px`) y se alinea con `--row-bottom` / `--row-inset`.
- [ ] Si hay inputs con teclado móvil, la vista o modal va anclada arriba y sus desplegables abren hacia abajo.
- [ ] Verificada en `390 × 844`, `320 × 568` (sin recorte horizontal en inputs) y `640 × 360` (landscape), con textos largos (*«San Francisco de Campeche, México»*, *«Capricornio»*).
- [ ] Foco de teclado (`:focus-visible`), `Escape` e `inert` sobre el fondo cuando se abre una vista o modal.

### Prompt base para Claude Design (copiar al pedir maquetas nuevas)

```text
CONTEXTO DE MARCA — Eclíptica (LuiguiDev/ecliptica-app)
Estética: planetario minimalista «liquid-glass» sobre espacio profundo (#050510).
Tipografía: 'Segoe UI', system-ui, -apple-system, sans-serif (sin fuentes externas).
Idioma y tono: español neutro, directo y breve (2.ª persona: «Toca», «Arrastra», «Ver mi carta →»).

PALETA SEMÁNTICA (no inventar colores nuevos):
- Base espacial: #050510 | Modal: rgba(14,14,36,0.96) | Popup: #15152c
- Solar: #f089e2 | Lunar: #79c5ff | Ascendente: #9dff9a | Inclinación/estaciones: #7fe7ff
- Liquid-glass: gradiente blanco 13%→5%, borde blanco 18%, brillo superior inset 1px 25%, blur(28px) saturate(170%).

COMPONENTES Y REGLAS ESTRICTAS:
1. Botones: altura de fila 44px, gap 8px.
   - CTA único principal: píldora blanca (.light-btn: fondo #fff, texto #0a0b16).
   - Acción secundaria / confirmar: píldora cristal (.glass-btn). NUNCA usar botones magenta sólidos.
   - Iconos: círculo 44×44px (.icon-btn).
2. Panel inferior móvil: radius 32px, padding 18px 22px, puntos de carrusel arriba del título del signo, regla SVG pegada (12px) a la fila de botones.
3. Modales con teclado: ancladas arriba (padding-top ~8vh), dropdowns hacia abajo, gap interno 22px.
4. Continuidad espacial: cualquier vista nueva a pantalla completa debe alinear su fila de acciones inferior exactamente en la misma posición (--row-bottom / --row-inset) que el panel principal.
5. Casos de estrés obligatorios en la maqueta y en la implementación con Devin:
   - Viewports: 390×844 (móvil base), 320×568 (pantalla estrecha sin recorte de inputs) y 640×360 (landscape).
   - Textos largos: probar con «San Francisco de Campeche, México» y signos largos como «Capricornio» / «Sagitario».
```
