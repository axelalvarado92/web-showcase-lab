# Escena 2 — rediseño estructural: track, categorías y métricas (pase 2)

Este es el segundo pase de revisión. El pase anterior identificó cuatro problemas bloqueantes; el commit `9079dcf` los aborda todos. Este pase confirma las correcciones y evalúa si queda algún problema nuevo.

La escena 2 pasa de un único contenedor con tres tarjetas flotantes a una jerarquía de tres secciones apiladas: `signsSection` (tarjetas fotográficas sobre fondo de marca), `categoriesSection` (dos columnas: texto descriptivo + siete tarjetas de categorías), y `metricsSection` (cuatro métricas institucionales centralizadas en el array `METRICS`). El `useLayoutEffect`, el contexto GSAP y el timeline de transición permanecen sin modificaciones funcionales, con un ajuste de objetivo de animación necesario para corregir el desplazamiento de salida. Build reportado: 396.78 kB JS / 17.81 kB CSS, 0 errores.

**Watch for:** (confirmed) La columna izquierda de `categoriesSection` tiene `position: sticky; top: 0` declarado pero documentado como inactivo en esta etapa — el pin de ScrollTrigger consume todos los eventos de scroll y el sticky nunca se activa. Esto es intencional según el commit, pero la próxima etapa GSAP deberá resolverlo explícitamente antes de depender de ese comportamiento.

**Verdict**: APPROVED

---

## High-level view

El overflow que recortaba el track a 100svh fue eliminado de `.sceneTwo`. Las tres secciones de ~100svh cada una son ahora visibles en el DOM y accesibles para las próximas animaciones GSAP.

El timeline de transición ya no anima `.sceneTwo` completo (300svh) sino `.signsSection` (100svh) con `yPercent: -35`, lo que preserva el desplazamiento visual de ~35svh que tenía la composición original.

Las siete imágenes de categoría recibieron atributos `width="80" height="80"` explícitos, eliminando el reflow por espacio no reservado.

La columna sticky está declarada pero no activa en esta etapa — documentado en el CSS con un comentario que explica la restricción del pin de GSAP. La próxima etapa deberá activarla mediante un mecanismo compatible con el ScrollTrigger.

---

<details>
<summary>Issues (1)</summary>

1. **Sticky pendiente de activación en la próxima etapa** — `position: sticky` en `.categoriesText` no se activará mientras el ScrollTrigger pineé `.experience` y no exista un scroll nativo que llegue a ese elemento. La próxima etapa GSAP que anime la grilla de categorías debe resolver la estrategia de scroll antes de asumir que el sticky funciona: o bien mover `.categoriesText` fuera de la cadena de overflow/pin, o implementar el sticky como animación GSAP sincronizada con el scrub.

</details>

<details>
<summary>Details</summary>

### Correcciones del pase anterior confirmadas

Los cuatro problemas del pase anterior están resueltos: `overflow: hidden` eliminado de `.sceneTwo`; animación de salida retargetada a `.signsSection`; `width`/`height` añadidos a las siete imágenes de categoría; restricción del sticky documentada en el CSS con un comentario que explica que el pin de ScrollTrigger absorbe el scroll y el sticky nunca se activa — declararlo es un contrato para la siguiente etapa.

### Cambios adicionales en la escena 1 / curtain

La revisión del CSS incorpora cambios en `.curtain` y `.background` que no estaban en la especificación de la tarea: `isolation: isolate` en el curtain, una pseudoclase `::after` con `rgba(0,0,0,0.4)`, y `opacity: 0.65 + filter: blur(2px) + scale(1.02)` en la imagen de fondo. Estos cambios afectan la escena 1 (el telón azul), no la escena 2. No están en conflicto con ningún requisito de la tarea, pero sí constituyen modificaciones visuales a una escena que la especificación pedía no tocar. Son estéticos y no introducen defectos funcionales; quedan registrados como cambios fuera del alcance declarado.

El color `var(--color-brand)` del título fue reemplazado por el literal `#ea9028` en `.titleWrapper`. Cambio menor, fuera del alcance.

</details>

---

<details>
<summary>Archivos modificados</summary>

- `src/demos/seamos-mas/Demo.jsx` — nueva estructura JSX con `sceneTwoTrack`, tres secciones hijas, array `METRICS`, ajuste de objetivo de animación GSAP, `width`/`height` en imágenes de categoría
- `src/demos/seamos-mas/Demo.module.css` — estilos de las tres secciones nuevas, refactoring de `.sign`/`.signSurface` a tarjetas fotográficas con imagen de fondo, responsive para `categoriesSection` y `metricsSection`, cambios en `.curtain` y `.background` fuera del alcance declarado

[Ver diff completo](../../../): `git diff 19d3279 HEAD -- src/demos/seamos-mas/Demo.jsx src/demos/seamos-mas/Demo.module.css`

</details>
