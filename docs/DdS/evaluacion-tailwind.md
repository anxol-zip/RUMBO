# Evaluación: migrar los estilos de RUMBO a Tailwind CSS

Evaluación del 2026-11-29, después de la clase en la que el Mtro. Rafael Pérez presentó Tailwind CSS y sugirió que podría ayudar con la adaptabilidad a distintos dispositivos. Los números salen del código de `develop` en esa fecha.

## Recomendación

**No migrar antes de la defensa de HCI (1 de diciembre).** La interfaz ya es responsiva. Una migración completa toca todos los componentes, y no hay pruebas visuales que detecten lo que se rompa. Además, en la defensa cada integrante explica y modifica su código en vivo, sin IA. Cambiar la forma de escribir los estilos a dos días de esa evaluación lo haría más difícil.

**Después de la defensa sí conviene adoptarlo, pero de forma gradual** (ruta al final). El proyecto ya está muy cerca de lo que Tailwind v4 espera: los estilos dependen de variables CSS (*tokens*) y los temas se activan con atributos `data-*`.

## Cómo están hoy los estilos

| Qué | Dato |
| --- | --- |
| Hojas de estilo | Una sola: `frontend/src/index.css`, ~1,600 líneas y ~470 clases distintas |
| Variables CSS (*tokens*) | 56 (colores, espacios `--e-*`, radios `--r-*`, tamaños de letra `--t-*`, sombras), usadas 1,317 veces |
| Componentes | 53 archivos `.jsx` con 649 `className`; 47 se arman con condiciones (`` `panel-flotante${…}` ``) |
| Estilos en línea | 27 `style={{…}}`, casi todos con valores calculados en JS (alto de la hoja, ancho del panel, porcentajes de gráficas) |
| Adaptabilidad | 19 `@media` (la principal es `max-width: 820px`, 7 veces; 5 de `prefers-reduced-motion`) y 3 *container queries* en el panel |
| Temas de accesibilidad | Atributos en `<html>`: `data-letra` (100/125/150 %), `data-contraste="alto"` y `data-colores="daltonismo"`; el CSS cambia las variables |

Lo que ya hace la interfaz en distintos tamaños:

- **En celular** (≤ 820 px), el panel se vuelve una hoja inferior que se arrastra entre tres alturas (`hooks/useHoja.js`), la cabecera se convierte en menú, los filtros se desplazan en horizontal y el chat ocupa toda la pantalla.
- **En escritorio**, el panel ocupa un tercio o la mitad de la pantalla y su ancho se ajusta arrastrando el borde. Desde el 2026-11-29 ese ancho crece con el tamaño de letra.
- **Con letra grande**, todo está en `rem`, así que escala junto con el texto.

## Qué aportaría Tailwind

- **Breakpoints en un solo lugar.** Hoy `820px` está escrito en el CSS y otra vez en JS: `useHoja.js`, `Cabecera.jsx` (3 veces) y `Mapa.jsx`. Con `@theme` el breakpoint se define una vez. El JS tendría que seguir leyendo el mismo valor, por ejemplo desde una constante compartida.
- **Adaptabilidad junto al componente.** Con clases como `md:w-1/2` o `@container`, se ve en el JSX cómo cambia cada pieza, sin buscarlo en un archivo de 1,600 líneas.
- **Menos CSS muerto.** Tailwind genera solo las clases que se usan. Hoy, borrar un componente no borra sus reglas de `index.css`.
- **Lo que se vio en clase.** El equipo de DdS puede demostrar que aplicó la herramienta en partes nuevas del proyecto.

## Costo y riesgos de migrar todo

- **Volumen.** Reescribir las ~1,600 líneas y los 649 `className`. Muchas reglas usan selectores descendientes, `:is()`, `:has()` y *container queries*, y su traducción a utilidades no es mecánica.
- **Preflight** (el reset de Tailwind) cambia la base de toda la página:
  - Los 38 encabezados `<h1>`–`<h6>` sin clase propia pierden su tamaño.
  - Al menos 14 botones sin clase propia pierden fondo, borde y relleno.
  - Las listas pierden viñetas.
  - Los 4 `<dialog>` pierden el centrado (`margin: auto`), incluido el visor de fotos.
  - Los íconos SVG en línea pasan a `display: block`.
  - Los controles de Leaflet dependen de los estilos del navegador.
- **Leaflet.** Los marcadores del mapa son HTML en texto (`components/marcadores.js`, `Mapa.jsx`). Tailwind no ve esas clases al generar el CSS, así que tienen que seguir como CSS normal.
- **Orden de la cascada.** Tailwind v4 pone sus utilidades en `@layer utilities`. El CSS actual no está en ninguna capa, y el CSS sin capa le gana a cualquier capa: una utilidad no podría sobrescribir una regla existente hasta mover `index.css` a una capa.
- **Sin red de seguridad.** No hay pruebas visuales ni de punta a punta. Las 54 pruebas del frontend (`node --test`) revisan solo lógica, así que una regresión de estilo se vería hasta que alguien la note.

## Ruta gradual (después de la defensa)

1. **Instalar sin preflight.** Se agregan `tailwindcss` y `@tailwindcss/vite` (4.3.5 a esta fecha, compatible con Vite 8) y el plugin en `vite.config.js`. En el CSS se importan solo el tema y las utilidades:

   ```css
   @layer theme, base, components, utilities;
   @import "tailwindcss/theme.css" layer(theme);
   @import "tailwindcss/utilities.css" layer(utilities);
   ```

2. **Meter `index.css` en una capa** (`@layer components { … }`), para que las utilidades puedan ganarle. Se revisa que nada cambie con capturas antes y después.
3. **Pasar los tokens a `@theme`** (`--color-rosa`, `--spacing-*`, `--radius-*`, `--breakpoint-movil: 51.25rem`) y crear variantes para los temas:

   ```css
   @custom-variant contraste (&:where([data-contraste="alto"] *));
   @custom-variant daltonismo (&:where([data-colores="daltonismo"] *));
   ```

   El tamaño de letra no necesita variante: todo está en `rem`.
4. **Usarlo en lo nuevo o lo que se reescriba**, una pantalla a la vez, empezando por las más simples (`Acerca`, tarjetas). En cada pantalla se borran de `index.css` las reglas que dejaron de usarse.
5. **Antes de tocar las pantallas grandes** (`Turista`, `Panel`), agregar pruebas visuales: capturas en 390 × 844 y 1440 × 900, con letra normal y muy grande, y con alto contraste.

**Listo cuando:** `index.css` solo tiene lo que Tailwind no cubre (Leaflet, animaciones, temas), las capturas de antes y después coinciden, y el breakpoint móvil vive en un solo lugar.
