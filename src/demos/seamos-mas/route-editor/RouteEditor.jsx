import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './RouteEditor.module.css'

const MAP_ASSET = '/demos/seamos-mas/maps/chile-silhouette.svg'
const VIEW_BOX = '450 0 162.5365 708.72205'

function createSmoothPath(points) {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let path = `M ${points[0].x} ${points[0].y}`

  for (let i = 0; i < points.length - 1; i++) {
    const previous = points[i - 1] || points[i]
    const current = points[i]
    const next = points[i + 1]
    const following = points[i + 2] || next

    const cp1 = {
      x: current.x + (next.x - previous.x) / 6,
      y: current.y + (next.y - previous.y) / 6,
    }

    const cp2 = {
      x: next.x - (following.x - current.x) / 6,
      y: next.y - (following.y - current.y) / 6,
    }

    path += ` C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${next.x} ${next.y}`
  }

  return path
}

function RouteEditor() {
  const svgRef = useRef(null)
  const routeRef = useRef(null)
  const draggingIndex = useRef(null)

  const [points, setPoints] = useState([])
  const [progress, setProgress] = useState(0)
  const [marker, setMarker] = useState(null)
  const [routeLength, setRouteLength] = useState(0)
  const [copied, setCopied] = useState(false)

  const pathD = useMemo(() => createSmoothPath(points), [points])

  function getSvgCoordinates(event) {
    const svg = svgRef.current
    const point = svg.createSVGPoint()

    point.x = event.clientX
    point.y = event.clientY

    const matrix = svg.getScreenCTM()

    if (!matrix) return null

    const coordinates = point.matrixTransform(matrix.inverse())

    return {
      x: Number(coordinates.x.toFixed(2)),
      y: Number(coordinates.y.toFixed(2)),
    }
  }

  function handlePointerDown(event) {
    if (event.button !== 0) return

    event.preventDefault()

    const targetPoint = event.target.closest('[data-point-index]')
    const svg = svgRef.current

    if (targetPoint) {
      draggingIndex.current = Number(targetPoint.dataset.pointIndex)
    } else {
      const coordinates = getSvgCoordinates(event)

      if (!coordinates) return

      draggingIndex.current = points.length
      setPoints((current) => [...current, coordinates])
    }

    svg.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event) {
    if (draggingIndex.current === null) return

    const coordinates = getSvgCoordinates(event)

    if (!coordinates) return

    const index = draggingIndex.current

    setPoints((current) =>
      current.map((point, pointIndex) =>
        pointIndex === index ? coordinates : point,
      ),
    )
  }

  function handlePointerUp(event) {
    draggingIndex.current = null

    if (svgRef.current?.hasPointerCapture(event.pointerId)) {
      svgRef.current.releasePointerCapture(event.pointerId)
    }
  }

  function removeLastPoint() {
    setPoints((current) => current.slice(0, -1))
    setProgress(0)
  }

  function clearRoute() {
    setPoints([])
    setProgress(0)
    setMarker(null)
  }

  async function copyPath() {
    if (!pathD) return

    try {
      await navigator.clipboard.writeText(pathD)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  useEffect(() => {
    const route = routeRef.current

    if (!route || points.length < 2) {
      setRouteLength(0)
      setMarker(null)
      return
    }

    const length = route.getTotalLength()
    const position = route.getPointAtLength(length * progress)

    setRouteLength(length)
    setMarker({ x: position.x, y: position.y })
  }, [pathD, points.length, progress])

  return (
    <main className={styles.editor}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>HERRAMIENTA DE DESARROLLO</p>
          <h1>Editor de recorrido</h1>
          <p className={styles.description}>
            Hacé clic sobre el mapa para agregar puntos. Arrastralos para
            ajustar el trazado.
          </p>
        </div>
      </header>

      <section className={styles.workspace}>
        <div className={styles.mapPanel}>
          <div className={styles.mapCanvas}>
            <img src={MAP_ASSET} alt="" draggable="false" />

            <svg
              ref={svgRef}
              className={styles.svg}
              viewBox={VIEW_BOX}
              preserveAspectRatio="none"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              {pathD && (
                <>
                  <path
                    d={pathD}
                    className={styles.routeBase}
                  />

                  <path
                    ref={routeRef}
                    d={pathD}
                    className={styles.routeProgress}
                    strokeDasharray={routeLength || 1}
                    strokeDashoffset={routeLength * (1 - progress)}
                  />
                </>
              )}

              {points.map((point, index) => (
                <circle
                  key={index}
                  data-point-index={index}
                  cx={point.x}
                  cy={point.y}
                  r="4.5"
                  className={styles.routePoint}
                />
              ))}

              {marker && (
                <g transform={`translate(${marker.x} ${marker.y})`}>
                  <circle r="5.5" className={styles.marker} />
                  <circle r="2" fill="white" />
                </g>
              )}
            </svg>
          </div>
        </div>

        <aside className={styles.controls}>
          <div className={styles.controlSection}>
            <h2>Diseñar recorrido</h2>
            <p>
              Cada clic agrega un punto. Podés mover los puntos existentes
              arrastrándolos sobre el mapa.
            </p>

            <div className={styles.actions}>
              <button
                type="button"
                onClick={removeLastPoint}
                disabled={points.length === 0}
              >
                Deshacer punto
              </button>

              <button
                type="button"
                onClick={clearRoute}
                disabled={points.length === 0}
              >
                Limpiar
              </button>
            </div>

            <p className={styles.pointCount}>
              Puntos agregados: <strong>{points.length}</strong>
            </p>
          </div>

          <div className={styles.controlSection}>
            <h2>Vista previa</h2>
            <label htmlFor="route-progress">
              Avance del recorrido: {Math.round(progress * 100)}%
            </label>

            <input
              id="route-progress"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={progress}
              disabled={points.length < 2}
              onChange={(event) => setProgress(Number(event.target.value))}
            />
          </div>

          <div className={styles.controlSection}>
            <h2>Exportar ruta</h2>
            <p>
              Copiá el trazado SVG para reemplazar el atributo <code>d</code>{' '}
              de la ruta en Demo.jsx.
            </p>

            <button
              type="button"
              className={styles.copyButton}
              onClick={copyPath}
              disabled={points.length < 2}
            >
              {copied ? 'Copiado' : 'Copiar path SVG'}
            </button>

            <pre className={styles.pathOutput}>
              {pathD || 'Todavía no hay puntos en el recorrido.'}
            </pre>
          </div>
        </aside>
      </section>
    </main>
  )
}

export default RouteEditor