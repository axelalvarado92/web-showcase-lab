# Diagnóstico: `.people` invisible en mobile — Seamos Más

**Resumen ejecutivo:** El elemento `.people` termina posicionado con su borde inferior exactamente en el fondo del viewport (top≈241px, bottom=464px en un viewport de 464px). La imagen ocupa el 48% inferior de la pantalla, pero la imagen PNG tiene espacio transparente interno en la parte superior que hace que el área visual de las personas represente solo una fracción de esos 223px. El scrub lag de 1 segundo (medición tomada en tránsito) desplaza adicionalmente el elemento +207px, confirmando que la animación no ha terminado de liquidarse. El problema tiene dos capas: (1) la altura asignada en mobile (`48svh`) es insuficiente para mostrar las personas a un tamaño legible, y (2) GSAP compone correctamente la transformación pero el destino final (`yPercent: -100` → translateY neto = 0) solo lleva el elemento a tocar el borde inferior del viewport, no a verse dentro de él de forma satisfactoria.

---

## A. Causa Probable

### Causa principal: `yPercent: -100` lleva a las personas exactamente al borde inferior del viewport, no dentro de él

El CSS posiciona `.people` con `bottom: 0` y `transform: translate(-50%, 100%)`. Esto pone el elemento completamente debajo del viewport. GSAP anima `yPercent` de su valor implícito inicial a `-100`, que equivale a `-1 × altura del elemento` = `-223px`. Dado que la baseline ya incluye `translateY(+223px)` del CSS, el resultado neto al finalizar la animación es `translateY = 0`. Con `bottom: 0` y `translateY(0)`, el borde inferior del elemento coincide exactamente con el borde inferior del viewport. Las personas "tocan" el suelo del viewport pero no están centradas dentro de él; su borde superior queda en `464 - 223 = 241px` desde arriba.

### Causa secundaria: `height: 48svh` en mobile es demasiado pequeño

La regla `@media (max-width: 767px)` sobreescribe la altura de `.people` a `48svh`. En el viewport de 464px: `0.48 × 464 = 222.72px ≈ 223px`. Con esa altura, las personas solo ocupan el 48% inferior del viewport. Si la imagen PNG tiene espacio transparente en la parte superior (lo cual es común en este tipo de ilustraciones de personas de cuerpo completo), el área visual real de las personas es aún menor.

### Causa terciaria: el scrub lag de 1 segundo

`scrub: 1` le da a GSAP 1 segundo de retardo para alcanzar el estado final. La medición (`translateY: +207px`) fue tomada mientras el scrub aún estaba liquidándose. Al estado real final (progress=1 estabilizado), el translateY neto sería ~0, pero la posición resultante ya es problemática por las razones anteriores.

---

## B. Evidencia

### B.1 CSS de `.people` (Demo.module.css)

**Regla base:**
```css
.people {
  position: absolute;
  z-index: 2;
  bottom: 0;
  left: 50%;
  height: min(78svh, 850px);   /* ← desktop: hasta 850px */
  width: auto;
  max-width: 100%;
  object-fit: contain;
  object-position: center bottom;
  transform: translate(-50%, 100%);  /* ← estado inicial: completamente debajo */
  will-change: transform;
  pointer-events: none;
}
```

**Regla mobile (`@media (max-width: 767px)`):**
```css
.people {
  height: 48svh;        /* ← reemplaza min(78svh, 850px) */
  width: auto;
  max-width: 100%;
  max-height: none;
}
```

No hay regla `@media` que modifique `bottom`, `left`, `position` ni `transform` para mobile. El `transform: translate(-50%, 100%)` del estado base permanece intacto.

### B.2 Animación GSAP (Demo.jsx)

```js
// Dentro de useLayoutEffect con gsap.context y gsap.matchMedia
transition.to(
  `.${styles.people}`,
  {
    yPercent: -100,
    duration: 3,
    ease: 'none',
  },
  0,  // ← posición 0 en la timeline
)
```

**No hay `gsap.set` sobre `.people`** antes de este `to()`. GSAP parte del estado CSS sin modificación previa.

GSAP captura el `transform: translate(-50%, 100%)` inicial del CSS al momento de crear la animación. Internamente descompone:
- `translateX`: `-50%` → guardado como porcentaje del elemento (`xPercent: -50`)
- `translateY`: `+100%` → guardado como valor absoluto en píxeles (`y: +223px`, calculado sobre la altura del elemento en ese momento)

La animación `to({ yPercent: -100 })` le indica a GSAP que el destino es `translateY = -100% de la altura del elemento = -223px`. El valor de partida capturado es `+223px`. La animación interpola de `+223px` a `-223px`, resultando en un **desplazamiento neto de Y = 0** al llegar a progress=1.

### B.3 Composición del `transform` final

| Componente | Valor |
|---|---|
| CSS inicial `translateX` | `-50%` → `-185px` |
| CSS inicial `translateY` | `+100%` → `+223px` |
| GSAP `yPercent: -100` al final | `-223px` |
| **translateY neto al final** | `+223px - 223px = **0px**` |

Matriz DOM esperada al final estabilizado: `matrix(1, 0, 0, 1, -185, 0)`  
Matriz DOM medida en tránsito (scrub lag): `matrix(1, 0, 0, 1, -185.203, 207.312)`

El `+207` medido confirma que la animación estaba al `~93%` de completar su recorrido Y (`207 / 223 ≈ 93%`) en el momento de la captura.

### B.4 Geometría real al final estabilizado

Viewport: 369×464px.

| Propiedad | Cálculo | Valor |
|---|---|---|
| Altura del elemento | `48svh × 464px` | `223px` |
| `bottom: 0` | borde inferior = altura del viewport | `464px` |
| `translateY` neto final | `+223 - 223` | `0px` |
| **top real** | `464 - 223 + 0` | **`241px`** |
| **bottom real** | `464 + 0` | **`464px`** |
| Área visible | `464 - 241` | `223px` (100% del elemento) |

El elemento es **técnicamente visible** al 100%, pero ocupa únicamente el 48% inferior del viewport. Con transparencia interna en el PNG, el área visual de las personas dentro de esos 223px puede ser significativamente menor.

### B.5 Duración total de la timeline y cobertura de `.people`

```
curtain:      posición 0, duración 1.6   → finaliza en t=1.6
people:       posición 0, duración 3.0   → finaliza en t=3.0
titleStretch: posición 0, duración 1.0   → finaliza en t=1.0
signs set:    posición 1.15, duración 0  → en t=1.15
signs to:     posición 1.15, duración 1 + stagger(0.70×2)=1.4 → finaliza en t=3.55
```

**Duración total de la timeline: 3.55 unidades.**

La animación de `.people` cubre de `t=0` a `t=3.0`, es decir el **84.5%** de la timeline. Al llegar a ScrollTrigger progress=1, la timeline alcanza `t=3.55` y `.people` ya completó su recorrido.

### B.6 Comportamiento de `useLayoutEffect` y `gsap.matchMedia`

El setup usa `useLayoutEffect` (se ejecuta antes del primer paint), `gsap.context()` para scoping, y `gsap.matchMedia()` para la condición `prefers-reduced-motion: no-preference`. No hay dependencias en el array del hook (`[]`), por lo que no se re-ejecuta en re-renders. La limpieza con `context.revert()` y `media.revert()` es correcta. No hay riesgo de doble inicialización.

### B.7 `sceneTwo` — overflow y dimensiones

```css
.sceneTwo {
  position: absolute;
  z-index: 1;
  inset: 0;              /* ← ocupa exactamente el viewport durante el pin */
  overflow: hidden;      /* ← corta cualquier elemento que salga por los bordes */
  background: #f3e4ce;
}
```

`overflow: hidden` sobre `.sceneTwo` corta a `.people` cuando el elemento está completamente fuera (estado inicial, `translateY +223px` → el borde superior está en `464px` que es el borde de `sceneTwo`). Sin embargo, como `.people` tiene `z-index: 2` sobre `.sceneTwo`, esto no es un problema para la visibilidad final.

Crítico: si en algún punto del scrub el elemento aún tiene parte de su borde superior sobre `y > 464px`, **puede no verse por `overflow: hidden`** incluso si GSAP ya comenzó la animación.

### B.8 Pin-spacer

`pin-spacer height: 1624px` = altura total del documento. ScrollTrigger pina `.experience` y agrega el spacer equivalente. Durante el pin, `.experience` mantiene `height: 100svh = 464px`. Esto no afecta la geometría interna de `.sceneTwo` ni de `.people`. La geometría es correcta.

---

## C. Alternativas de Solución

### Opción 1 (Recomendada): Aumentar la altura de `.people` en mobile y ajustar el origen de la animación con `gsap.set`

**Qué modificar:**
1. En `Demo.module.css`, cambiar `height: 48svh` a `height: min(70svh, 500px)` dentro del `@media (max-width: 767px)`.
2. En `Demo.jsx`, agregar un `gsap.set` antes del `transition.to` para que GSAP capture el estado transformado como baseline limpia:

```js
// Antes de transition.to('.people', ...)
gsap.set(`.${styles.people}`, { yPercent: 100, xPercent: -50 })
```

Y cambiar la animación a `fromTo` explícito:

```js
transition.fromTo(
  `.${styles.people}`,
  { yPercent: 100, xPercent: -50 },
  { yPercent: -100, duration: 3, ease: 'none' },
  0,
)
```

**Por qué funcionaría:**
- Aumentar la altura hace que las personas sean más grandes y visibles en mobile.
- El `fromTo` explícito elimina la ambigüedad de cómo GSAP captura el CSS inicial y garantiza que el recorrido completo es de `yPercent: 100` a `yPercent: -100`, un desplazamiento neto de `-200%` de la altura del elemento.
- Con `height: min(70svh, 500px)` en viewport 464px: `0.70 × 464 = 325px`. El recorrido completo sería de +325px a -325px. Al finalizar: `bottom: 0` + `translateY(-325px)` → borde superior en `464 - 325 - 325 = -186px`... Espera — hay que recalcular.

Recalculo con `fromTo(yPercent: 100 → yPercent: -100)`:
- `yPercent: 100` → `translateY = +325px` (elemento 325px debajo de su posición natural)
- `yPercent: -100` → `translateY = -325px` (elemento 325px arriba de su posición natural)
- Posición natural con `bottom: 0`: top=`464-325=139px`, bottom=`464px`
- Con `translateY: -325px` al final: top=`139-325=-186px`, bottom=`464-325=139px`

Esto lleva las personas completamente fuera por arriba — no es el resultado deseado. El problema es que `yPercent: -100` no significa "mostrar el elemento completamente visible", sino "desplazar el elemento hacia arriba en 100% de su propia altura".

**El destino correcto para mobile es `yPercent: 0`** (sin desplazamiento extra), que posiciona el elemento con `bottom: 0` tal como define el CSS. Para llegar al estado final visible, la animación debe ir de `yPercent: 100` (completamente fuera) a `yPercent: 0` (posición natural).

**Riesgos:** Cambiar `yPercent: -100` a `yPercent: 0` en la animación existente puede romper el comportamiento en desktop, donde la animación fue validada. Se necesita un `gsap.matchMedia` separado para mobile vs. desktop.

**Afecta desktop:** Sí, si se cambia el valor final de `yPercent`. Requiere bifurcación por breakpoint.

---

### Opción 2: Cambiar el destino de la animación a `yPercent: 0` solo en mobile usando `gsap.matchMedia`

**Qué modificar:**  
En `Demo.jsx`, usar las condiciones de `gsap.matchMedia` para diferenciar la animación de `.people` según el breakpoint:

```js
media.add({
  isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  isMobile:  '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
}, (context) => {
  const { isDesktop, isMobile } = context.conditions

  // ...resto de la timeline...

  transition.fromTo(
    `.${styles.people}`,
    { yPercent: 100, xPercent: -50 },
    {
      yPercent: isDesktop ? -100 : 0,  // en mobile llega a posición natural
      duration: 3,
      ease: 'none',
    },
    0,
  )
})
```

**Por qué funcionaría:**
- En desktop: `yPercent: 100 → -100` = el comportamiento actual validado.
- En mobile: `yPercent: 100 → 0` = las personas salen de abajo y se detienen en su posición natural (borde inferior en fondo del viewport).
- Con `height: 48svh = 223px` en 464px viewport, el resultado sería: top=241px, bottom=464px. Todavía solo el 48% inferior, pero al menos las personas están completamente en frame.
- Combinado con `height: min(70svh, 500px)` en CSS para mobile: top=`464-325=139px`, visible en el 70% inferior de la pantalla, mucho más impactante.

**Riesgos:**
- Requiere que el valor `0` del `yPercent` en mobile sea coherente con el diseño visual esperado (personas con los pies en el borde inferior del viewport).
- Si en algún punto se agrega animación posterior en la timeline para `.people`, hay que verificar que `yPercent: 0` sea compatible.

**Afecta desktop:** No, el breakpoint `min-width: 768px` aisla el cambio.

---

### Opción 3: Mantener `yPercent: -100` pero redefinir el origen con `gsap.set` y CSS corregido

**Qué modificar:**
1. Cambiar el CSS base de `.people` para que el estado inicial NO use `transform: translate(-50%, 100%)` sino simplemente `transform: translateX(-50%)` y posicionar el elemento debajo del viewport con `bottom: -100%` o `top: 100%`.
2. Usar `gsap.set` explícito en JS para el estado inicial y controlar todo desde GSAP.

**Por qué funcionaría:**
- Separa la responsabilidad: CSS solo centra horizontalmente, GSAP controla toda la posición vertical.
- Elimina el problema de composición de transforms entre CSS y GSAP.

**Riesgos:**
- Cambiar el CSS base puede afectar el estado `prefers-reduced-motion`, que tiene su propia lógica.
- Más intrusivo que la Opción 2.
- Requiere revisar que `bottom: -100%` funcione correctamente con el contenedor `position: absolute` / `overflow: hidden`.

**Afecta desktop:** Potencialmente, si el comportamiento de `bottom: -100%` difiere entre viewports.

---

## D. Solución Recomendada

**Opción 2 con ajuste de altura CSS.**

**Razonamiento:**

1. **El diagnóstico confirma que el destino `yPercent: -100` es incorrecto para mobile.** Con `bottom: 0`, `yPercent: -100` desplaza las personas 223px hacia arriba de su posición natural, sacándolas por arriba en lugar de mostrarlas centradas en la escena. El valor correcto para el estado final visible en mobile es `yPercent: 0` (posición natural: borde inferior de las personas = borde inferior del viewport).

2. **El uso de `gsap.matchMedia` ya está en el código** — la transición entera está dentro de `media.add('(prefers-reduced-motion: no-preference)', ...)`. Extender esa condición para bifurcar por breakpoint es el cambio mínimo necesario y sigue el patrón ya establecido en el proyecto.

3. **Aumentar la altura a `min(70svh, 500px)` en mobile** (sin tocar el JS) hace las personas visualmente más grandes e impactantes. Con `yPercent: 0` como destino, la geometría final sería: `height = 325px`, `top = 139px`, `bottom = 464px` — las personas ocupan el 70% inferior del viewport, que es exactamente la proporción visual que tiene en desktop.

**Cambios concretos:**

En `Demo.module.css`, dentro de `@media (max-width: 767px)`:
```css
.people {
  height: min(70svh, 500px);  /* era 48svh */
}
```

En `Demo.jsx`, bifurcar la animación de `.people`:
```js
media.add(
  {
    isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
    isMobile:  '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
  },
  (context) => {
    const { isMobile } = context.conditions

    // …timeline existente…

    transition.fromTo(
      `.${styles.people}`,
      { yPercent: 100, xPercent: -50 },
      {
        yPercent: isMobile ? 0 : -100,
        duration: 3,
        ease: 'none',
      },
      0,
    )
  },
)
```

Nota: si se usa `fromTo` en lugar del `to` actual, el `gsap.set` inicial del CSS (`translate(-50%, 100%)`) queda sobreescrito de forma explícita y predecible desde el primer frame.

---

## E. Validación

Para cada viewport, verificar usando Chrome DevTools con el inspector de elementos y el panel de Rendering → "Show FPS meter":

### Procedimiento general

1. Abrir DevTools → Device Toolbar → configurar el viewport.
2. Recargar la página para que GSAP tome las dimensiones correctas.
3. Hacer scroll hasta el final.
4. Con `$0` seleccionar `.people` → Panel Computed → verificar `transform`, `top`, `bottom`, `height`.
5. Verificar visualmente que las personas son visibles y no están cortadas.

### Viewport 369 × 464 px (mobile mínimo)

- **Esperado post-fix:** `height ≈ 325px` (70svh), `top ≈ 139px`, `bottom ≈ 464px`, `transform: matrix(1,0,0,1,-185,0)`.
- Las personas ocupan el 70% inferior de la pantalla, visibles en su totalidad.
- Verificar que no hay corte por `overflow: hidden` de `.sceneTwo` durante la transición.

### Viewport 390 × 844 px (iPhone 14)

- **Esperado:** `height ≈ 405px` (min(70svh=591px, 500px) → 500px si 70svh > 500), en 844px: `70svh = 591px` → aplica el cap de 500px.
- `top ≈ 844 - 500 = 344px`, `bottom ≈ 844px`.
- Las personas llenan los 500px inferiores. Verificar que los carteles no quedan tapados (`.signs` tiene `z-index: 3`, `top: 5%`).

### Viewport 768 × 1024 px (tablet)

- **Esperado:** esta resolución está por encima del breakpoint de 767px, por lo que se aplica la animación de desktop (`yPercent: -100`).
- `height: min(78svh=798px, 850px) = 798px`.
- El comportamiento ya fue validado. Confirmar que no hay regresión.

### Viewport 1280 × 551 px (laptop landscape)

- **Esperado:** desktop path. `height: min(78svh=430px, 850px) = 430px`.
- `yPercent: -100` → `translateY: -430px`. Con `bottom: 0`: `top = 551 - 430 - 430 = -309px` (elemento sube por encima del viewport).
- Este es el comportamiento actual validado en desktop. Confirmar sin regresión.

### Viewport 1920 × 1080 px (full HD)

- **Esperado:** desktop path. `height: min(78svh=842px, 850px) = 842px`.
- `yPercent: -100` → `translateY: -842px`. Con `bottom: 0`: las personas suben completamente.
- Confirmar que la transición es fluida y el estado final es el mismo que en la validación original.

---

## Notas adicionales

### Sobre la imagen PNG y la transparencia interna

No es posible confirmar desde el código si `recursos-04.png` tiene espacios transparentes en la parte superior. Sin embargo, con `object-fit: contain` y `object-position: center bottom`, el navegador ajusta la imagen al bounding box del elemento respetando el aspect ratio, alineada al borde inferior. Si hay padding transparente en el PNG, el `object-position: center bottom` debería minimizar el impacto. Aun así, si el problema persiste visualmente luego del fix, se recomienda inspeccionar el PNG para recortar el espacio transparente superior.

### Sobre el `scrub: 1` y las mediciones

La medición de `translateY: +207px` fue tomada con `scrub: 1` activo, que introduce hasta 1 segundo de lag. Para diagnóstico preciso, usar `scrub: true` (sin lag) temporalmente o esperar 1-2 segundos después de llegar al final del scroll antes de capturar el estado.

### Sobre `signLeft` y `signRight`

En `Demo.jsx` los carteles usan `styles.signLeft` y `styles.signRight`, pero en `Demo.module.css` esos selectores no están definidos (solo `.sign` y `.signCenter`). Esto no es el foco del diagnóstico pero puede producir un warning en runtime.
