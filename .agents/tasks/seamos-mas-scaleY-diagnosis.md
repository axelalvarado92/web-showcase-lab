# Diagnóstico técnico: animación scaleY invisible en la demo Seamos Más

**Fecha:** 2025  
**Archivos inspeccionados:**
- `src/demos/seamos-mas/Demo.jsx`
- `src/demos/seamos-mas/Demo.module.css`
- `src/styles/global.css`
- `src/styles/variables.css`
- `Portal-b2b/experiments/scroll-lab/src/App.jsx` (referencia)

---

## Respuesta resumida

El `scaleY` **sí se aplica** al elemento correcto (`titleStretchRef` → `.titleStretch`), pero **no produce efecto visual perceptible** por dos causas combinadas que se potencian entre sí:

1. **Causa principal (certeza alta):** El telón (`.curtain`) tiene `overflow: hidden`. El `titleStretch` y el `title` están dentro del telón. Cuando `scaleY > 1`, el título crece verticalmente hacia afuera de sus límites originales, pero ese crecimiento queda clippeado por el `overflow: hidden` del contenedor padre. El elemento se deforma, pero la parte que crece fuera de su bounding box original es recortada e invisible.

2. **Causa secundaria (certeza alta):** La animación inicial de GSAP aplica `scale: 0.82` y `z: -120` directamente sobre `titleRef` (el `<h1>`), que es un hijo del `titleStretchRef`. GSAP registra las transformaciones en la propiedad `transform` inline del elemento. Cuando la timeline `transition` luego aplica `scaleY` sobre `titleStretchRef`, ambas transformaciones coexisten en elementos distintos, pero el estado `scale: 0.82` del `<h1>` hace que el contenido visual sea un 18% más pequeño de lo que debería ser. El `scaleY: 1.55` sobre el wrapper no recupera ese tamaño desde la perspectiva del observador; expande un contenedor cuyo contenido interno ya está reducido y retrocedido en profundidad.

3. **Causa terciaria (certeza media):** `perspective: 1200px` y `transform-style: preserve-3d` en `.curtain`, combinados con `perspective: 1000px` en `.titleWrapper` y `transform-style: preserve-3d` en `.title`, crean un contexto 3D anidado. El `z: -120` del `<h1>` hace que el título retroceda realmente en el espacio 3D, reduciendo su tamaño percibido aún más. Un `scaleY` sobre un ancestro 2D no compensa un desplazamiento en profundidad del descendiente.

---

## Evidencia por pregunta

### 1. Estructura JSX del título y sus contenedores

```
.experience (experienceRef)
└── .curtain (curtainRef) ← GSAP mueve esto con yPercent: -100
    ├── .background (img)
    └── .titleWrapper
        └── .titleStretch (titleStretchRef) ← GSAP aplica scaleY aquí
            └── <h1 .title> (titleRef) ← GSAP aplica scale:0.82 + z:-120 aquí
                ├── .lineMask > .hero-line "Capacitación de calidad..."
                └── .lineMask > .hero-line "mundo laboral"
```

`titleStretchRef` es el wrapper directo del `<h1>`. `titleRef` es el `<h1>` mismo. Las dos refs apuntan a elementos distintos pero anidados.

### 2. Configuración completa de GSAP y ScrollTrigger

**Timeline `intro` (sin ScrollTrigger, se ejecuta al montar):**
```js
// Demo.jsx líneas 50–79
const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })

intro.fromTo('.hero-line', { yPercent: 110, opacity: 0 }, {
  yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.35,
})
// posición implícita: después del stagger anterior
intro.to(titleRef.current, {   // <-- aplica sobre el <h1>
  scale: 0.82, z: -120,
  duration: 1.1, ease: 'power2.inOut',
}, '+=0.25')
```

**Timeline `transition` (con ScrollTrigger):**
```js
// Demo.jsx líneas 83–110
const transition = gsap.timeline({
  scrollTrigger: {
    trigger: experienceRef.current,  // .experience
    start: 'top top',
    end: '+=250%',
    scrub: 1,
    pin: true,
    anticipatePin: 1,
  },
})

transition.to(curtainRef.current, {   // mueve el telón completo
  yPercent: -100, ease: 'none',
}, 0)

transition.to(titleStretchRef.current, {  // <-- aplica sobre el wrapper
  scaleY: 1.55, duration: 1, ease: 'none',
  transformOrigin: '50% 50%',
}, 0.6)
```

### 3. Relación entre ambas timelines y cuándo se ejecuta cada una

La `intro` arranca automáticamente al montar el componente (sin ScrollTrigger). Termina dejando el `<h1>` con `transform: scale(0.82) translateZ(-120px)` escrito inline por GSAP.

La `transition` empieza cuando el usuario hace scroll, **después** de que `intro` ya completó. El `scaleY` se agrega sobre `titleStretchRef` (el wrapper), no sobre el mismo elemento que modificó `intro`. Son dos elementos distintos en la jerarquía, por lo tanto no hay conflicto directo de propiedad GSAP, pero sí hay interacción visual.

La posición `0.6` en la timeline `transition` significa que el `scaleY` empieza cuando el telón ya recorrió el 60% de su timeline interna (que tiene duración implícita = `duration` del tween del telón, que es la duración por defecto de GSAP = 0.5s de timeline, escalado por el scrub). En la práctica, con `scrub: 1` y `end: '+=250%'`, el `scaleY` arranca bastante tarde en el recorrido del scroll.

### 4. Si el scaleY se aplica al elemento correcto

Sí, `titleStretchRef.current` apunta al `div.titleStretch` que es el contenedor directo del `<h1>`. El elemento es correcto en términos de jerarquía. El problema no es de targeting.

### 5. CSS que limita, sobrescribe o neutraliza la transformación

**El hallazgo más crítico:**

```css
/* Demo.module.css — .curtain */
.curtain {
  position: absolute;
  z-index: 2;
  inset: 0;
  overflow: hidden;   /* ← CLIP activo */
  background: #ffffff;
  perspective: 1200px;
  transform-style: preserve-3d;
  will-change: transform;
}
```

El `.curtain` tiene `overflow: hidden`. El `.titleWrapper` y el `.titleStretch` están dentro del `.curtain`. Cuando `scaleY` aumenta la altura del `.titleStretch`, los píxeles que crecen más allá del bounding box original quedan dentro del `.curtain`, pero como el `.curtain` tiene `overflow: hidden`, **cualquier overflow visual hacia fuera del viewport que el curtain ocupa queda recortado**. Mientras el curtain tiene `height: 100%` (porque `inset: 0` lo hace ocupar todo `.experience`), el texto que crece ya está dentro de esos límites pero visualmente es difícil percibir la diferencia porque el texto empieza centrado y el estiramiento se da tanto hacia arriba (donde hay espacio libre antes del header) como hacia abajo (donde puede tocar el borde inferior del curtain y ser recortado).

Adicionalmente:

```css
/* .titleWrapper */
.titleWrapper {
  perspective: 1000px;  /* segundo contexto de perspectiva anidado */
}

/* .title */
.title {
  transform-style: preserve-3d;  /* propaga el contexto 3D hacia abajo */
  will-change: transform;
}
```

Tener `perspective` en `.curtain` **y** en `.titleWrapper` es redundante y potencialmente conflictivo para el renderizado 3D. Más importante: `transform-style: preserve-3d` en `.curtain` y en `.title` crea un **stacking context 3D activo**. Algunos navegadores no admiten que un ancestro con `overflow: hidden` y `transform-style: preserve-3d` coexistan correctamente — el navegador puede "aplanar" la escena 3D al encontrar el `overflow: hidden`.

```css
/* .lineMask */
.lineMask {
  overflow: hidden;  /* recorta el hero-line durante su animación de entrada */
}
```

Este `overflow: hidden` recorta las líneas verticalmente. Es intencional para la animación de entrada, pero también recorta el estiramiento vertical del texto. Cuando `scaleY` escala hacia arriba el `titleStretch`, las letras se estiran, pero las líneas que las contienen tienen sus propios recortes.

### 6. Si la animación inicial deja un estado de transform que interfiere

Sí, de forma indirecta. GSAP escribe en `titleRef.current` (el `<h1>`):

```
transform: scale(0.82) translateZ(-120px)
```

Este estado persiste cuando arranca `transition`. El `<h1>` está "atrás" en el eje Z y reducido al 82%. Cuando `titleStretchRef` recibe `scaleY: 1.55`, escala el wrapper que **contiene** ese `<h1>` ya transformado. El resultado visual es:

- El `<h1>` tiene `scale: 0.82` propio → lo hace más pequeño que su tamaño natural.
- El wrapper recibe `scaleY: 1.55` → escala verticalmente todo lo que está dentro.
- El efecto neto sobre el `<h1>` es `scaleY = 1.55 × 0.82 ≈ 1.27` percibido (aproximado, no exacto porque son escalas en distintos ejes y en distintos elementos del árbol DOM).
- El `z: -120` hace que el `<h1>` retroceda en la perspectiva 3D → aparece más pequeño perceptualmente y más difuso.

Esto significa que incluso si `overflow: hidden` no recortara nada, el efecto del `scaleY: 1.55` quedaría parcialmente "deshecho" por el `scale: 0.82` preexistente del `<h1>` hijo.

### 7. Si el scrub, posición del timeline o rango de ScrollTrigger hace que la animación no avance

La configuración del ScrollTrigger es:

```js
trigger: experienceRef.current,  // .experience = 100svh
start: 'top top',
end: '+=250%',
scrub: 1,
```

`end: '+=250%'` = 250% del viewport height de scroll. Con `scrub: 1`, la animación tiene 1 segundo de suavizado. La timeline interna tiene:

- `curtainRef` tween: posición `0`, duración implícita (0.5s GSAP por defecto).
- `titleStretchRef` tween: posición `0.6`, duración `1`.

La duración total de la timeline es `0.6 + 1 = 1.6` unidades de timeline. GSAP mapea ese rango a los 250% del viewport. El `scaleY` ocupa las últimas 1 unidad de timeline, que corresponden al rango de scroll del `~37.5%` al `100%` del recorrido del pin. Es una ventana de scroll **razonablemente grande**, no es que la animación dure un instante.

**Sin embargo**, el `curtainRef` tween (posición `0`) tiene duración implícita de 0.5 unidades. Eso significa que el telón completo sube en el primer ~31% del recorrido del scroll, y el `scaleY` arranca en el `0.6/1.6 = 37.5%`. Cuando el `scaleY` debería estar produciendo efecto, el telón ya está desapareciendo hacia arriba. El título sale de la pantalla **antes** de que el scaleY llegue a valores visibles. Esto confirma que la animación del scroll en sí no está mal configurada en tiempos, pero la secuencia hace que el elemento visible desaparezca antes de que el efecto sea máximo.

**Corrección importante sobre la duración del curtain:** el tween del curtain no tiene `duration` explícita → GSAP usa 0.5s. Con `ease: 'none'`, el curtain recorre `yPercent: -100` en 0.5 unidades de timeline. El `scaleY` empieza en `0.6`. Esto significa que cuando el `scaleY` arranca (posición 0.6), el curtain **ya terminó** de animarse (posición 0 + duración 0.5 = termina en 0.5). El telón ya se fue y el título — que está dentro del curtain — también se fue antes de que el `scaleY` sea perceptible.

### 8. Si el elemento tiene dimensiones muy pequeñas o su composición tipográfica disimula el efecto

El título usa `Anton` (sans-serif condensed, weight 400) a un tamaño de `clamp(1rem, 8cqw, 8rem)`. Con `container-type: inline-size` en `.titleWrapper`, `8cqw` del ancho del viewport en desktop es aproximadamente `8vw`. En un viewport de 1440px: `8 × 1440 / 100 ≈ 115px`. Eso es un título grande.

El texto tiene `line-height: 1.08`, muy condensado. El `Anton` es una tipografía naturalmente muy alta y estrecha. Un `scaleY` sobre una fuente ya verticalmente condensada (y con `scale: 0.82` aplicado) tiene menos impacto visual que el mismo `scaleY` sobre una fuente proporcional. La tipografía **no es la causa principal**, pero contribuye a que el efecto sea menos dramático de lo esperado.

### 9. Diferencias entre la implementación de referencia (Portal-b2b) y la actual

| Aspecto | Portal-b2b (referencia) | Seamos Más (actual) |
|---|---|---|
| **Elemento animado** | `.intro__title-scale` (selector de clase) | `titleStretchRef.current` (ref React) |
| **Contenedor del título** | Sin `overflow: hidden` en el padre directo | `.curtain` tiene `overflow: hidden` |
| **Transform-style** | No usa `preserve-3d` en el título ni su wrapper | `.curtain` y `.title` usan `preserve-3d` |
| **Perspective** | No usa `perspective` en la jerarquía del título | `.curtain` tiene `perspective: 1200px`, `.titleWrapper` tiene `perspective: 1000px` |
| **Animación previa sobre el título** | No hay `scale` ni `z` previos sobre el elemento que recibe `scaleY` | El `<h1>` tiene `scale: 0.82, z: -120` antes del scroll |
| **Elemento que recibe scaleY** | El wrapper `.intro__title-scale` **directamente** (no tiene animaciones previas) | El wrapper `titleStretch` que contiene un `<h1>` ya transformado |
| **Posición en la timeline** | `0.6` (coincide con el inicio del movimiento de la otra capa) | `0.6` (pero la animación del curtain ya termina en `0.5`) |
| **Recorte de overflow** | No identificado `overflow: hidden` sobre el wrapper del título | Múltiples capas de recorte: `.curtain`, `.lineMask` |
| **Stacking context 3D** | Plano 2D, sin `transform-style: preserve-3d` | Contexto 3D activo en toda la jerarquía |

La diferencia estructural más importante es que en Portal-b2b, el elemento que recibe `scaleY` (`.intro__title-scale`) **no tiene ninguna transformación previa** y **no está dentro de un contenedor con `overflow: hidden` ni con `transform-style: preserve-3d`**. Está en un contexto limpio de transformaciones.

---

## Conclusiones

### Causas ordenadas por certeza

**1. (Certeza alta) `overflow: hidden` en `.curtain` recorta el overflow del title stretch.**  
El `titleStretch` vive dentro del `.curtain` que tiene `overflow: hidden`. El crecimiento vertical del `scaleY` puede quedar recortado en el borde inferior del curtain. Con la tipografía centrada verticalmente, el texto que crece hacia abajo sale del área visible del curtain.

**2. (Certeza alta) La animación del curtain termina en posición `0.5` de la timeline; el `scaleY` arranca en `0.6`. Cuando el scaleY es visible, el curtain ya salió de la pantalla.**  
El título vive dentro del curtain. Si el curtain terminó de animarse (yPercent: -100) en la posición `0.5` de la timeline y el `scaleY` arranca en `0.6`, el título ya fue arrastrado fuera de la pantalla antes de que el scaleY sea perceptible. El efecto existe, pero no es visible porque el elemento ya no está en el viewport.

**3. (Certeza alta) El `scale: 0.82` y `z: -120` del `<h1>` contra-restan el `scaleY: 1.55` del wrapper.**  
La escala neta percibida es menor que el factor `1.55` indicado, y el retroceso en profundidad hace el texto más pequeño y alejado visualmente.

**4. (Certeza media) `transform-style: preserve-3d` en `.curtain` puede ser aplanado por algunos navegadores al detectar `overflow: hidden` en el mismo elemento.**  
Según la especificación CSS, un elemento con `overflow: hidden` **no puede** propagar `transform-style: preserve-3d` — el navegador lo fuerza a `flat`. Esto significa que el contexto 3D del `<h1>` puede colapsar, y el `z: -120` quedar ignorado o interpretado de forma inesperada. Chrome/Edge suelen respetar esto, Firefox también. Esta interacción puede producir comportamientos inconsistentes entre navegadores.

**5. (Certeza media) `.lineMask { overflow: hidden }` recorta las líneas del título verticalmente.**  
Cada línea del título está envuelta en un `.lineMask` con `overflow: hidden`. Cuando `scaleY` escala verticalmente, las letras crecen pero la máscara no, recortando el descenso y el ascenso de los caracteres.

---

## Solución recomendada

La solución requiere abordar el problema desde dos ángulos: la secuencia de la timeline y el contexto CSS del elemento animado.

### Cambio 1: Mover el scaleY al elemento correcto y en el momento correcto

El `scaleY` debe aplicarse sobre `titleRef.current` (el `<h1>`) directamente, **después** de que la animación inicial estableció `scale: 0.82`. Usar `scaleY` en GSAP sobre un elemento que ya tiene `scale` no reemplaza el scale completo — GSAP maneja `scaleX`, `scaleY` y `scale` como propiedades separadas que se componen. Se puede aplicar `scaleY` sobre `titleRef.current` sin afectar el `scale: 0.82` preexistente.

```js
// Reemplazar el tween actual de titleStretchRef por:
transition.to(
  titleRef.current,       // <-- el <h1>, mismo elemento que tiene scale:0.82
  {
    scaleY: 1.9,          // valor mayor para compensar el scale:0.82 preexistente
    duration: 1,
    ease: 'none',
    transformOrigin: '50% 100%',  // anclar al borde inferior para que suba
  },
  0,                      // posición 0: simultáneo con el inicio del curtain
)
```

Usar `transformOrigin: '50% 100%'` ancla la deformación al borde inferior del texto, que es el comportamiento más natural visualmente (el texto se estira "hacia arriba" mientras el telón sube).

### Cambio 2: Eliminar el overflow: hidden del curtain o sacar el título de él

Opción A (menos invasiva): quitar `overflow: hidden` de `.curtain` y reemplazarlo por `clip-path: inset(0)` sobre `.experience`. `clip-path: inset(0)` recorta visualmente igual que `overflow: hidden` pero **no afecta el contexto de stacking 3D ni bloquea `transform-style: preserve-3d`**.

Opción B: mover el `.titleWrapper` fuera del `.curtain` y posicionarlo absolutamente dentro de `.experience`, para que el title tenga su propio stacking context independiente del overflow del curtain.

### Cambio 3: Ajustar la duración del curtain en la timeline

```js
transition.to(curtainRef.current, {
  yPercent: -100,
  duration: 1.6,   // duración explícita igual a la duración total de la timeline
  ease: 'none',
}, 0)
```

Con esta duración, el curtain se mueve durante toda la timeline (posición 0 a 1.6), el título permanece visible mientras el scaleY produce efecto.

### Cambio 4: Eliminar perspectivas anidadas innecesarias

Remover `perspective: 1000px` de `.titleWrapper` (ya tiene perspectiva desde `.curtain`). Y evaluar si `transform-style: preserve-3d` en `.title` es necesario, ya que activa el contexto 3D en un elemento dentro de uno con `overflow: hidden`.

---

## Efectos secundarios potenciales

- **Cambio 1:** Aplicar `scaleY` sobre el `<h1>` que ya tiene `scale: 0.82` puede producir un efecto de "aplastamiento" inesperado si el `scaleX` también se ve afectado. GSAP debería manejar `scaleY` independientemente, pero conviene verificar.
- **Cambio 2 Opción A:** Quitar `overflow: hidden` del `.curtain` puede hacer que la imagen de fondo (`.background`) se desborde si tiene dimensiones mayores al viewport. Verificar que `.experience` tenga su propio recorte.
- **Cambio 2 Opción B:** Mover el título fuera del curtain lo desacopla del movimiento `yPercent: -100` del curtain. Para mantener el efecto de "título que sube con el telón", habría que animar el título por separado o usar un tween sincronizado.
- **Cambio 3:** Ralentizar el curtain puede hacer que la escena 2 (la imagen) tarde más en aparecer, lo que puede sentirse lento si el pin ya dura 250% del viewport.
- **Cambio 4:** Eliminar `perspective` de `.titleWrapper` cambia la profundidad percibida de la animación `z: -120` del `<h1>`. El título puede verse más o menos alejado según el contexto de perspectiva resultante.

---

## Si el diagnóstico necesita confirmación adicional

Para confirmar la causa del `overflow: hidden`, abrir DevTools → Elements → seleccionar `.curtain` → quitar `overflow: hidden` en tiempo real y observar si el scaleY se vuelve visible. Esta prueba no modifica archivos y confirmaría la causa en segundos.

Para confirmar el problema de timing, en DevTools → GSAP Devtools (o manualmente) observar el progreso de la timeline `transition` y verificar que cuando `scaleY` está en su valor máximo, el curtain ya salió del viewport.
