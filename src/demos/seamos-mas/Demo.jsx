
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Demo.module.css'

gsap.registerPlugin(ScrollTrigger)

const ASSETS = '/demos/seamos-mas'

const METRICS = [
  { value: '1,1M',    label: 'horas de capacitación' },
  { value: '1.000+',  label: 'cursos' },
  { value: '15.000+', label: 'personas capacitadas' },
  { value: '20+',     label: 'empresas' },
]

function Demo() {
  const experienceRef = useRef(null)
  const curtainRef = useRef(null)
  const titleRef = useRef(null)
  const titleStretchRef = useRef(null)
  const signMotionRef = useRef(new WeakMap())
  const signMotionListRef = useRef([])
  const sceneThreeRef = useRef(null)
  const sceneFourRef = useRef(null)
  const sceneFourTextRef = useRef(null)
  const sceneFiveRef = useRef(null)
  const mapRouteRef = useRef(null)
  const mapMarkerRef = useRef(null)
  const mapJourneyRef = useRef(null)
  const sceneTwoTrackRef = useRef(null)
  const signsSectionRef = useRef(null)
  const categoriesSectionRef = useRef(null)
  const categoriesGridRef = useRef(null)
  const categoriesGridViewportRef = useRef(null)
  const metricsSectionRef = useRef(null)

  const [headerVisible, setHeaderVisible] = useState(true)

  useEffect(() => {
    const image = new Image()
  
    image.src = `${ASSETS}/curso2.webp`
  
    image.decode().catch(() => {
      // El navegador podrá mostrarla cuando termine de cargar.
    })
  }, [])

  const getSignMotion = (element) => {
    let motion = signMotionRef.current.get(element)
  
    if (!motion) {
      const config = {
        duration: 0.6,
        ease: 'power2.out',
      }
  
      motion = {
        x: gsap.quickTo(element, 'x', config),
        y: gsap.quickTo(element, 'y', config),
        rotateX: gsap.quickTo(element, 'rotationX', config),
        rotateY: gsap.quickTo(element, 'rotationY', config),
        scale: gsap.quickTo(element, 'scale', config),
      }
  
      signMotionRef.current.set(element, motion)
      signMotionListRef.current.push(motion)
    }
  
    return motion
  }
  
  const handleSignPointerMove = (event) => {
    if (
      event.pointerType !== 'mouse' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
  
    const element = event.currentTarget
    const rect = element.getBoundingClientRect()
  
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
  
    const motion = getSignMotion(element)
  
    motion.x((x - 0.5) * 8)
    motion.y((y - 0.5) * 8)
  }
  
  const handleSignPointerLeave = (event) => {
    const motion = signMotionRef.current.get(event.currentTarget)
  
    if (!motion) return
  
    motion.x(0)
    motion.y(0)
  }

  useEffect(() => {
    let lastScrollY = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const scrollDifference = currentScrollY - lastScrollY

      if (currentScrollY < 80 || scrollDifference < -5) {
        setHeaderVisible(true)
      } else if (scrollDifference > 5) {
        setHeaderVisible(false)
      }

      lastScrollY = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  
  
  useLayoutEffect(() => {
    const context = gsap.context(() => {
      const media = gsap.matchMedia()
    
      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          // Aparición inicial del título.
          const intro = gsap.timeline({
            defaults: {
              ease: 'power3.out',
            },
          })
    
          intro.fromTo(
            '.hero-line',
            {
              yPercent: 110,
              opacity: 0,
            },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.9,
              stagger: 0.25,
            },
          )
    
          intro.to(
            titleRef.current,
            {
              scale: 0.82,
              z: -120,
              duration: 0.8,
              ease: 'power2.inOut',
            },
            '+=0.01',
          )
    
          // Transición entre las dos escenas.
          const transition = gsap.timeline({
            scrollTrigger: {
              trigger: experienceRef.current,
              start: 'top top',
              end: '+=2900%',
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })

          // Preparación del recorrido sobre el mapa.
          const MAP_CONFIG = {
            markerScreenPosition: 0.3,
            routeSamples: 500,
          }
          const route = mapRouteRef.current
          const routeLength = route.getTotalLength()
          
          const routeSamples = Array.from(
            { length: MAP_CONFIG.routeSamples + 1 },
            (_, index) => {
              const progress = index / MAP_CONFIG.routeSamples
              const point = route.getPointAtLength(routeLength * progress)
          
              return {
                progress,
                x: point.x,
                y: point.y,
              }
            },
          )
          
          let routeProgress = 0
          let previousMapY = null
          
          gsap.set(route, {
            strokeDasharray: routeLength,
            strokeDashoffset: routeLength,
          })
          
          const updateMapMarker = () => {
            const matrix = route.getScreenCTM()
          
            if (!matrix) return
          
            const currentMapY =
              Number(gsap.getProperty(mapJourneyRef.current, 'y')) || 0
          
            let direction = 0
          
            if (previousMapY !== null) {
              if (currentMapY < previousMapY) {
                direction = 1
              } else if (currentMapY > previousMapY) {
                direction = -1
              }
            }
          
            previousMapY = currentMapY
          
            const viewport = sceneFiveRef.current.getBoundingClientRect()
          
            const targetScreenY =
              viewport.top +
              viewport.height * MAP_CONFIG.markerScreenPosition
          
            let bestProgress = routeProgress
            let minDistance = Infinity
          
            routeSamples.forEach((sample) => {
              // Evita saltos y respeta la dirección del recorrido.
              if (direction === 1 && sample.progress < routeProgress) return
              if (direction === -1 && sample.progress > routeProgress) return
          
              const screenY =
                matrix.b * sample.x +
                matrix.d * sample.y +
                matrix.f
          
              const distance = Math.abs(screenY - targetScreenY)
          
              if (distance < minDistance) {
                minDistance = distance
                bestProgress = sample.progress
              }
            })
          
            routeProgress = bestProgress
          
            route.style.strokeDashoffset =
              routeLength * (1 - routeProgress)
          
            const point = route.getPointAtLength(
              routeLength * routeProgress,
            )
          
            mapMarkerRef.current.setAttribute(
              'transform',
              `translate(${point.x} ${point.y})`,
            )
          }
          
          updateMapMarker()
    
          // El telón completo se desplaza hacia arriba.
          transition.to(
            curtainRef.current,
            {
              yPercent: -100,
              duration: 1.6,
              ease: 'none',
            },
            0,
          )
    
          // El título se deforma y retrocede en profundidad.
          transition.to(
            titleStretchRef.current,
            {
              scaleY: 1.27,
              duration: 1,
              ease: 'none',
              transformOrigin: '50% 50%',
            },
            0,
          )
    
          // Primero aparece la tarjeta central.
          transition.fromTo(
            `.${styles.signCenter}`,
            {
              yPercent: 80,
              autoAlpha: 0,
            },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 1,
              ease: 'power1.out',
            },
            1,
          )
          
          // Después aparecen las tarjetas laterales.
          transition.fromTo(
            [
              `.${styles.signLeft}`,
              `.${styles.signRight}`,
            ],
            {
              yPercent: 80,
              autoAlpha: 0,
            },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 1,
              ease: 'power1.out',
            },
            1.40,
          )

          // El telón azul asciende y cubre la escena anterior.
          transition.fromTo(
            sceneThreeRef.current,
            {
              yPercent: 100,
            },
            {
              yPercent: 0,
              duration: 1.6,
              ease: 'none',
            },
            12.5,
          )

          // ─── SCENE 2: TRACK JOURNEY ───────────────────────────────

          // t=4.4: photographic cards start scrolling up.
          // Track moves from 0 to -100svh (height of signsSection).
          transition.to(
            sceneTwoTrackRef.current,
            {
              y: () => -signsSectionRef.current.offsetHeight,
              duration: 1.6,
              ease: 'none',
            },
            3.7,
          )

          // t=6.0 → t=9.6: 7 category cards ascend inside the viewport.
          // Grid moves in negative Y until all cards have been shown.
          transition.to(
            categoriesGridRef.current,
            {
              y: () => -(
                categoriesGridRef.current.scrollHeight -
                categoriesGridViewportRef.current.clientHeight
              ),
              duration: 3.1,
              ease: 'none',
            },
            6.0,
          )

          // t=9.6: track continues up to reveal metricsSection.
          // Adds the height of categoriesSection to the previous displacement.
          transition.to(
            sceneTwoTrackRef.current,
            {
              y: () =>
                -signsSectionRef.current.offsetHeight -
                categoriesSectionRef.current.offsetHeight,
              duration: 1.6,
              ease: 'none',
            },
            9.6,
          )

          // t=11.2: metrics enter with a soft entrance.
          transition.fromTo(
            metricsSectionRef.current.querySelectorAll(`.${styles.metricItem}`),
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.15,
              ease: 'power2.out',
            },
            11.2,
          )

          // Las líneas comienzan separadas y se acomodan al entrar la escena.
          transition.fromTo(
            `.${styles.textLine}`,
            {
              y: (index) => (index - 2) * 30,
            },
            {
              y: 0,
              duration: 1.6,
              ease: 'none',
            },
            12.5,
          )
          
          // Las letras se iluminan individualmente y en orden.
          transition.to(
            `.${styles.letterHighlight}`,
            {
              clipPath: 'inset(0 0% 0 0)',
              duration: 0.12,
              stagger: 0.045,
              ease: 'none',
            },
            13.0,
          )

          // La imagen permanece oculta hasta que comienza la transición.
          transition.set(
            sceneFourRef.current,
            { opacity: 0 },
            0,
          )

          // Estado inicial del texto de escena 4: fuera del viewport.
          transition.set(
            sceneFourTextRef.current,
            { yPercent: 150 },
            2,
          )

          // La imagen queda visible detrás del telón azul.
          transition.set(
            sceneFourRef.current,
            { opacity: 1 },
            16.9,
          )

          // ESCENA 4: entrada con zoom out.
          // La escena 3 asciende y revela la imagen de la escena 4.
          transition.to(
            sceneThreeRef.current,
            {
              yPercent: -100,
              duration: 1.6,
              ease: 'none',
            },
            16.9,
          )
          
          // La imagen se aleja mientras queda descubierta.
          transition.fromTo(
            `.${styles.groupImage}`,
            {
              scale: 1.35,
            },
            {
              scale: 1,
              duration: 1.6,
              ease: 'none',
            },
            16.9,
          )

          // ESCENA 4: texto asciende hasta posición central legible.
          transition.fromTo(
            sceneFourTextRef.current,
            { yPercent: 150 },
            {
              yPercent: 0,
              duration: 4,
              ease: 'none',
            },
            18.5,
          )

          // ESCENA 5: entrada del telón azul y revelado del mapa.
          // El telón azul asciende desde abajo.
          const textHeight = sceneFourTextRef.current.offsetHeight
          const viewportHeight = sceneFourRef.current.clientHeight
          const fraction = Math.max(0, Math.min(1,
            (viewportHeight - 0.85 * textHeight) / (1.5 * textHeight)
          ))
          const sceneFiveDelay = fraction * 1.6
          const sceneFiveStart = 20.1 + sceneFiveDelay
          const mapStart = sceneFiveStart + 1.6

          transition.fromTo(
            sceneFiveRef.current,
            {
              yPercent: 100,
            },
            {
              yPercent: 0,
              duration: 1.6,
              ease: 'none',
            },
            sceneFiveStart,
          )
          
          // La imagen del equipo se desplaza hacia arriba,
          // a menor velocidad que el telón.
          transition.to(
            `.${styles.groupImage}`,
            {
              yPercent: -20,
              duration: 1.6,
              ease: 'none',
            },
            sceneFiveStart,
          )

          // El título y el mapa comienzan a desplazarse
          // desde el mismo instante en que entra el telón.
          transition.to(
            mapJourneyRef.current,
            {
              y: () =>
                -(mapJourneyRef.current.offsetHeight -
                  sceneFiveRef.current.clientHeight),
              duration: 6.1,
              ease: 'none',
              onUpdate: updateMapMarker,
            },
            mapStart,
          )

          // El texto sale completamente por encima del viewport.
          transition.to(
            sceneFourTextRef.current,
            {
              y: () => -(
                sceneFourRef.current.clientHeight +
                sceneFourTextRef.current.offsetHeight
              ),
              duration: 4,
              ease: 'none',
            },
            18,
          )
          
          // Aparición progresiva de las zonas geográficas.
          const mapArtwork = mapRouteRef.current.closest(
            `.${styles.mapArtwork}`,
          )
          
          const zones = gsap.utils.toArray(
            mapArtwork.querySelectorAll(`.${styles.mapZone}`),
          )
          
          const zoneViewportHeight = sceneFiveRef.current.clientHeight
          const travelDistance =
            mapJourneyRef.current.offsetHeight - zoneViewportHeight
          
          zones.forEach((zone) => {
            const zonePosition =
              mapArtwork.offsetTop + zone.offsetTop
          
            const revealPosition =
              Math.max(0, zonePosition - zoneViewportHeight * 0.78)
          
            const progress = Math.min(
              1,
              revealPosition / travelDistance,
            )
          
            const revealTime = mapStart + progress * 6.1
          
            transition.fromTo(
              zone,
              {
                autoAlpha: 0,
                y: 18,
                scale: 0.92,
              },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.7,
                ease: 'back.out(1.7)',
              },
              revealTime,
            )
          })

          // Animación de contadores en casos de éxito.
          const metrics = gsap.utils.toArray('[data-value]')
          
          const metricsObserver = new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (!entry.isIntersecting) return
          
                const metric = entry.target
                const targetValue = Number(metric.dataset.value)
                const counter = { value: 0 }
          
                const sign = targetValue < 0 ? '-' : targetValue > 0 ? '+' : ''
          
                gsap.to(counter, {
                  value: targetValue,
                  duration: 1,
                  ease: 'power2.out',
                  snap: { value: 1 },
                  onUpdate: () => {
                    metric.textContent =
                      `${sign}${Math.abs(Math.round(counter.value))}%`
                  },
                })
          
                metricsObserver.unobserve(metric)
              })
            },
            {
              threshold: 0.5,
            },
          )
          
          metrics.forEach((metric) => metricsObserver.observe(metric))

          return () => {
            metricsObserver.disconnect()
            intro.kill()
            transition.scrollTrigger?.kill()
            transition.kill()
          }
        },
      )

      // Limpieza de matchMedia al revertir el context.
      return () => media.revert()
    }, experienceRef)

    return () => {
      context.revert()
      // Kill quickTo tweens created outside gsap.context() in getSignMotion().
      // These tweens are not tracked by context because they are created in
      // event handlers on demand. We iterate the companion list and kill each.
      signMotionListRef.current.forEach((motion) => {
        motion.x.tween?.kill()
        motion.y.tween?.kill()
        motion.rotateX.tween?.kill()
        motion.rotateY.tween?.kill()
        motion.scale.tween?.kill()
      })
      signMotionListRef.current = []
    }
  }, [])

  return (
    <main className={styles.demo}>
      <header
        className={`${styles.header} ${
          headerVisible ? '' : styles.headerHidden
        }`}
      >
        <nav className={styles.headerInner} aria-label="Navegación principal">
          <div className={`${styles.navigation} ${styles.navLeft}`}>
            <a
              href="#inicio"
              className={`${styles.navLink} ${styles.navLinkActive}`}
              aria-current="page"
            >
              Inicio
            </a>

            <a href="#quienes-somos" className={styles.navLink}>
              Quiénes somos
            </a>
          </div>

          <a
            href="#inicio"
            className={styles.logoLink}
            aria-label="Seamos Más - Inicio"
          >
            <img
              className={styles.logo}
              src={`${ASSETS}/logo.webp`}
              alt="Seamos Más"
            />
          </a>

          <div className={`${styles.navigation} ${styles.navRight}`}>
            <a href="#cursos" className={styles.navLink}>
              Cursos
            </a>

            <a href="#contacto" className={styles.navLink}>
              Contacto
            </a>
          </div>
        </nav>
      </header>

      <div className={styles.experience} ref={experienceRef} id="inicio">

        {/* ESCENA 2: queda debajo del telón */}
        <div className={styles.sceneTwo}>
          <div className={styles.sceneTwoTrack} ref={sceneTwoTrackRef}>

            {/* TARJETAS FOTOGRÁFICAS */}
            <section className={styles.signsSection} aria-label="Tarjetas de habilidades" ref={signsSectionRef}>
              <div className={styles.signs}>

                <div className={`${styles.sign} ${styles.signLeft}`}>
                  <div
                    className={styles.signSurface}
                    onPointerMove={handleSignPointerMove}
                    onPointerLeave={handleSignPointerLeave}
                  >
                    <img
                      className={styles.signImage}
                      src={`${ASSETS}/mujer04.webp`}
                      alt=""
                    />
                    <div className={styles.signOverlay}>
                      <h3>Habilidades blandas</h3>
                    </div>
                  </div>
                </div>

                <div className={`${styles.sign} ${styles.signCenter}`}>
                  <div
                    className={styles.signSurface}
                    onPointerMove={handleSignPointerMove}
                    onPointerLeave={handleSignPointerLeave}
                  >
                    <img
                      className={styles.signImage}
                      src={`${ASSETS}/hombre01.webp`}
                      alt=""
                    />
                    <div className={styles.signOverlay}>
                      <h3>Productividad digital y análisis de datos</h3>
                    </div>
                  </div>
                </div>

                <div className={`${styles.sign} ${styles.signRight}`}>
                  <div
                    className={styles.signSurface}
                    onPointerMove={handleSignPointerMove}
                    onPointerLeave={handleSignPointerLeave}
                  >
                    <img
                      className={styles.signImage}
                      src={`${ASSETS}/mujer02.webp`}
                      alt=""
                    />
                    <div className={styles.signOverlay}>
                      <h3>Normativas</h3>
                    </div>
                  </div>
                </div>

              </div>
            </section>

            {/* CATEGORÍAS DE FORMACIÓN */}
            <section className={styles.categoriesSection} aria-label="Categorias de formación" ref={categoriesSectionRef}>
              <div className={styles.categoriesText}>
                <h2 className={styles.categoriesTitle}>CATEGORIAS DE FORMACIÓN</h2>
                <p className={styles.categoriesSubtitle}>Diseñamos programas que combinan teoría y práctica para preparar equipos con las habilidades que el mercado laboral demanda.</p>
                <a href="#cursos" className={styles.categoriesCta}>
                  EXPLORAR CURSOS
                  <span aria-hidden="true">→</span>
                </a>
              </div>
              <div className={styles.categoriesGridViewport} ref={categoriesGridViewportRef}>
                <div className={styles.categoriesGrid} ref={categoriesGridRef}>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/aseo.webp`} alt="Aseo" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Aseo</span>
                </div>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/salud.webp`} alt="Salud" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Salud</span>
                </div>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/administracion.webp`} alt="Administración" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Administración</span>
                </div>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/gastronomia.webp`} alt="Gastronomía" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Gastronomía</span>
                </div>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/ofimatica.webp`} alt="Ofimática" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Ofimática</span>
                </div>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/tecnico.webp`} alt="Técnico" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Técnico</span>
                </div>
                <div className={styles.categoryCard}>
                  <img src={`${ASSETS}/habilidades-blandas.webp`} alt="Habilidades blandas" width="80" height="80" className={styles.categoryImg} />
                  <span className={styles.categoryName}>Habilidades blandas</span>
                </div>
              </div>
              </div>
            </section>

            {/* MÉTRICAS INSTITUCIONALES */}
            <section className={styles.metricsSection} aria-label="Métricas institucionales" ref={metricsSectionRef}>
              <div className={styles.metricsBlock}>
                {METRICS.map((m, i) => (
                  <div className={styles.metricItem} key={i}>
                    <span className={styles.metricValue}>{m.value}</span>
                    <span className={styles.metricLabel}>{m.label}</span>
                  </div>
                ))}
              </div>
            </section>

          </div>
        </div>

        {/* ESCENA 4: GRUPO */}
        <section
          className={styles.sceneFour}
          ref={sceneFourRef}
          aria-label="Nuestro equipo"
        >
          <img
            className={styles.groupImage}
            src={`${ASSETS}/curso2.webp`}
            alt=""
            decoding="async"
          />
        </section>
        
        {/* TEXTO INSTITUCIONAL: CAPA INDEPENDIENTE */}
        <div className={styles.sceneFourText} ref={sceneFourTextRef}>
          <h2 className={styles.sceneFourTitle}>
            APRENDIZAJE ORIENTADO A RESULTADOS
          </h2>
          <p className={styles.sceneFourParagraph}>
            Nuestro enfoque combina contenidos relevantes, metodologías prácticas y
            experiencias de aprendizaje que promueven la participación activa.
            Buscamos que los participantes no solo incorporen nuevos conocimientos,
            sino que también puedan transformarlos en herramientas útiles para enfrentar
            situaciones reales de su entorno laboral.
          </p>
          
          <p className={styles.sceneFourParagraph}>
            Entendemos que una capacitación efectiva no termina cuando finaliza un curso.
            Su verdadero valor se encuentra en la posibilidad de aplicar lo aprendido,
            mejorar las prácticas de trabajo y generar cambios positivos que contribuyan
            al desarrollo de las personas y de la organización.
          </p>
          
          <p className={styles.sceneFourParagraph}>
            Cada programa de capacitación se desarrolla con el propósito de generar aprendizajes
            relevantes y aplicables al entorno laboral. A través de contenidos claros,
            metodologías prácticas y experiencias participativas, buscamos que cada persona pueda
            incorporar nuevos conocimientos, fortalecer sus habilidades y trasladar lo aprendido
            a sus tareas cotidianas.
          </p>
          <p className={styles.sceneFourParagraphSecondary}>
            Contáctenos hoy para una consulta gratuita y descubra cómo podemos
            personalizar nuestras capacitaciones para satisfacer las necesidades
            específicas de su empresa.
          </p>
        </div>

        {/* ESCENA 1: telón que se desplaza hacia arriba */}
        <section className={styles.curtain} ref={curtainRef}>
          <video
            className={styles.background}
            src={`${ASSETS}/videos/video-corporativo1.mp4`}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />

          <div className={styles.titleWrapper}>
            <div ref={titleStretchRef} className={styles.titleStretch}>
              <h1 className={styles.title} ref={titleRef}>
                <span className={styles.lineMask}>
                  <span className="hero-line">
                    CAPACITACIÓN DE CALIDAD PARA EL
                  </span>
                </span>
          
                <span className={styles.lineMask}>
                  <span className="hero-line">
                    MUNDO LABORAL
                  </span>
                </span>
              </h1>
            </div>
          </div>
        </section>

        {/* ESCENA 3: TELÓN AZUL */}
        <section
          className={styles.sceneThree}
          ref={sceneThreeRef}
          aria-label="Nuestro compromiso con el crecimiento"
        >
          <div className={styles.sceneThreeContent}>
            <h2
              className={styles.sceneThreeText}
              aria-label="Tu empresa crece cuando tu equipo crece. Impulsa su talento y lleguen más lejos, juntos."
            >
              {[
                'TU EMPRESA CRECE',
                'CUANDO TU EQUIPO CRECE.',
                'IMPULSA SU TALENTO',
                'Y LLEGUEN MÁS LEJOS,',
                'JUNTOS.',
              ].map((line, lineIndex) => (
                <span className={styles.textLine} key={lineIndex}>
                  {Array.from(line).map((char, charIndex) => (
                    <span className={styles.letter} key={charIndex} aria-hidden="true">
                      <span className={styles.letterBase}>
                        {char === ' ' ? '\u00A0' : char}
                      </span>
        
                      <span className={styles.letterHighlight}>
                        {char === ' ' ? '\u00A0' : char}
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </h2>
          </div>
        </section>
        
        {/* ESCENA 5: PRESENCIA EN TODO CHILE */}
        <section
          className={styles.sceneFive}
          ref={sceneFiveRef}
          aria-label="Presencia en todo Chile"
        >
          <div
            className={styles.mapJourney}
            ref={mapJourneyRef}
          >
            <h2 className={styles.mapTitle}>
              ACOMPAÑAMOS A EMPRESAS DE TODO CHILE
            </h2>
        
            <div className={styles.mapArtwork}>
              <img
                className={styles.chileSilhouette}
                src={`${ASSETS}/maps/chile-silhouette.svg`}
                alt=""
                aria-hidden="true"
              />
        
              <svg
                className={styles.mapRoute}
                viewBox="450 0 162.5365 708.72205"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  ref={mapRouteRef}
                  className={styles.mapRouteLine}
                  d="
                    M 567.5 4.09
                    L 572.01 14.25
                    L 562.23 17.64
                    L 562.23 28.92
                    L 569.38 32.31
                    L 575.02 36.82
                    L 574.65 45.1
                    L 576.15 59.4
                    L 568.63 59.02
                    L 563.74 66.92
                    L 578.41 71.82
                    L 570.89 79.34
                    L 582.93 87.62
                    L 597.97 91.76
                    L 585.94 100.79
                    L 569 98.53
                    L 562.98 106.05
                    L 561.86 121.86
                    L 569 134.27
                    L 578.41 133.14
                    L 574.27 146.31
                    L 558.47 148.94
                    L 550.94 159.48
                    L 552.83 168.51
                    L 550.57 185.82
                    L 553.95 201.99
                    L 543.8 210.27
                    L 545.68 226.45
                    L 554.33 240.75
                    L 558.09 257.3
                    L 547.56 255.04
                    L 550.57 268.97
                    L 542.67 275.36
                    L 534.01 287.03
                    L 536.65 304.71
                    L 536.27 332.17
                    L 518.96 336.31
                    L 524.61 355.88
                    L 529.88 377.7
                    L 519.72 387.48
                    L 531.38 408.55
                    L 526.87 430.75
                    L 522.73 450.69
                    L 535.52 458.59
                    L 531.76 477.4
                    L 518.59 490.2
                    L 526.49 508.26
                    L 515.95 527.82
                    L 502.41 542.87
                    L 506.17 557.92
                    L 507.68 582.75
                    L 526.11 593.66
                    L 523.48 605.33
                    L 533.64 622.63
                    L 553.2 625.27
                    L 562.98 622.63
                    L 573.9 639.19
                    L 573.9 665.9
                    L 577.28 676.81
                    L 587.44 697.88
                    L 597.97 703.53
                  "
                />
        
                <g
                  ref={mapMarkerRef}
                  className={styles.mapMarker}
                  transform="translate(540 700)"
                >
                  <circle cx="0" cy="0" r="2.6" />
                  <path
                    className={styles.mapMarkerArrow}
                    d="M -0.8 -0.4 L 0 0.6 L 0.8 -0.4"
                  />
                </g>
            </svg>

              <span className={`${styles.mapZone} ${styles.zoneNorth}`}>
                Zona Norte
              </span>

              <span className={`${styles.mapZone} ${styles.zoneCentral}`}>
                Zona Central
              </span>

              <span className={`${styles.mapZone} ${styles.zoneSouth}`}>
                Zona Sur
              </span>

              <span className={`${styles.mapZone} ${styles.zoneAustral}`}>
                Zona Austral
              </span>
            </div>

            {/* CASOS DE ÉXITO */}
            <section
              className={styles.successStories}
              aria-labelledby="success-stories-title"
            >
              <header className={styles.successStoriesHeader}>
                <span className={styles.successStoriesEyebrow}>
                  RESULTADOS QUE IMPULSAN
                </span>

                <h2 id="success-stories-title">
                  CASOS DE ÉXITO
                </h2>

                <p>
                  Acompañamos a las organizaciones a desarrollar
                  el talento de sus equipos y alcanzar nuevos objetivos.
                </p>

                <span className={styles.successStoriesDisclaimer}>
                  Resultados ilustrativos
                </span>
              </header>

              <div className={styles.successStoriesGrid}>
                <article className={styles.successStoryCard}>
                  <span className={styles.successStoryCategory}>
                    EMPRESA DE SERVICIOS
                  </span>

                  <strong
                    className={styles.successStoryMetric}
                    data-value="-42"
                  >
                    0%
                  </strong>

                  <h3>
                    Menos tiempo de capacitación
                  </h3>

                  <p>
                    <strong>Desafío:</strong> procesos de inducción
                    extensos y poco estandarizados.
                  </p>

                  <p>
                    <strong>Solución:</strong> implementación de
                    programas de formación estructurados y adaptados
                    a cada equipo.
                  </p>

                  <span className={styles.successStoryResult}>
                    Mayor eficiencia en la incorporación de personal.
                  </span>
                </article>

                <article className={styles.successStoryCard}>
                  <span className={styles.successStoryCategory}>
                    COMERCIO Y RETAIL
                  </span>

                  <strong
                    className={styles.successStoryMetric}
                    data-value="31"
                  >
                    0%
                  </strong>

                  <h3>
                    Mejora en el desempeño comercial
                  </h3>

                  <p>
                    <strong>Desafío:</strong> diferencias en el
                    conocimiento de productos y atención al cliente.
                  </p>

                  <p>
                    <strong>Solución:</strong> capacitación en
                    habilidades comerciales y atención al cliente.
                  </p>

                  <span className={styles.successStoryResult}>
                    Equipos más preparados y seguros.
                  </span>
                </article>

                <article className={styles.successStoryCard}>
                  <span className={styles.successStoryCategory}>
                    INSTITUCIÓN EDUCATIVA
                  </span>

                  <strong
                    className={styles.successStoryMetric}
                    data-value="94"
                  >
                    0%
                  </strong>

                  <h3>
                    Finalización de capacitaciones
                  </h3>

                  <p>
                    <strong>Desafío:</strong> baja participación
                    y continuidad en los procesos formativos.
                  </p>

                  <p>
                    <strong>Solución:</strong> itinerarios de
                    aprendizaje y seguimiento del progreso.
                  </p>

                  <span className={styles.successStoryResult}>
                    Mayor compromiso con el aprendizaje.
                  </span>
                </article>
              </div>
            </section>
           
            {/* FOOTER: CONTINUIDAD DE LA ESCENA 5 */}
            <footer className={styles.footer} id="contacto">
              <div className={styles.footerHeader}>
                <img
                  className={styles.footerLogo}
                  src={`${ASSETS}/logo.webp`}
                  alt="Seamos Más"
                />
                <h2 className={styles.footerSlogan}>
                  IMPULSAMOS EL TALENTO. POTENCIAMOS ORGANIZACIONES.
                </h2>
              </div>

              <div className={styles.footerContent}>
                <section className={styles.footerAbout}>
                  <h3>SOBRE NOSOTROS</h3>
                  <p>
                    Somos una solución integral de capacitación empresarial.
                    Ofrecemos cursos presenciales y online con metodologías
                    innovadoras y contenidos personalizados. Potenciamos el
                    talento y el desarrollo organizacional de nuestros clientes.
                  </p>
                </section>

                <section className={styles.footerContact}>
                  <h3>CONTACTO</h3>

                  <a
                    className={styles.footerContactItem}
                    href="https://www.google.com/maps/search/?api=1&query=Sotomayor+575+oficina+1303+Iquique+Chile"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                    <span>Sotomayor 575, oficina 1303, Iquique, Chile.</span>
                  </a>

                  <a
                    className={styles.footerContactItem}
                    href="tel:+56953768383"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.8 2.1Z" />
                    </svg>
                    <span>+56 9 5376 8383</span>
                  </a>

                  <a
                    className={styles.footerContactItem}
                    href="mailto:contacto@seamosmas.cl"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                    <span>contacto@seamosmas.cl</span>
                  </a>

                  <a
                    className={styles.footerContactItem}
                    href="https://wa.me/56953768383"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7a8.5 8.5 0 1 1 16.3-3.8Z" />
                      <path d="M8.5 8.5c.4 2.5 2.5 4.6 5 5" />
                    </svg>
                    <span>Escribinos por WhatsApp</span>
                  </a>
                </section>
              </div>

              <div className={styles.footerBottom}>
                <p>
                  © Seamos Más · 2024 · Todos los derechos reservados.
                </p>
              </div>
            </footer>

          </div>
        </section>

      </div>
    </main>
  )
}

export default Demo
