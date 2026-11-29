
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Demo.module.css'

gsap.registerPlugin(ScrollTrigger)

const ASSETS = '/demos/seamos-mas'

function Demo() {
  const experienceRef = useRef(null)
  const curtainRef = useRef(null)
  const titleRef = useRef(null)
  const titleStretchRef = useRef(null)
  const signMotionRef = useRef(new WeakMap())
  const sceneThreeRef = useRef(null)
  const sceneFourRef = useRef(null)
  const sceneFiveRef = useRef(null)
  const mapRouteRef = useRef(null)
  const mapMarkerRef = useRef(null)
  const mapJourneyRef = useRef(null)

  const [headerVisible, setHeaderVisible] = useState(true)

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
  
    motion.x((x - 0.5) * 10)
    motion.y(-4 + (y - 0.5) * 10)
  
    motion.rotateY((x - 0.5) * 30)
    motion.rotateX((0.5 - y) * 30)
  
    motion.scale(4)
  }
  
  const handleSignPointerLeave = (event) => {
    const motion = signMotionRef.current.get(event.currentTarget)
  
    if (!motion) return
  
    motion.x(0)
    motion.y(0)
    motion.rotateX(0)
    motion.rotateY(0)
    motion.scale(1)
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
            end: '+=2000%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        // Preparación del recorrido sobre el mapa.
        const route = mapRouteRef.current
        const routeLength = route.getTotalLength()
        
        gsap.set(route, {
          strokeDasharray: routeLength,
          strokeDashoffset: routeLength,
        })
        
        const routeProgress = { value: 0 }
        
        const updateMapMarker = () => {
          const progress = routeProgress.value
        
          // Sincronizar el trazado con el marcador.
          route.style.strokeDashoffset = routeLength * (1 - progress)
        
          // Posicionar la flecha sobre el extremo del trazado.
          const point = route.getPointAtLength(
            routeLength * progress,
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
  
        // Primero aparece el pasto y las flores.
        transition.fromTo(
          `.${styles.flowers}`,
          {
            yPercent: 100,
          },
          {
            yPercent: 0,
            duration: 2,
            ease: 'none',
          },
          0.8,
        )

        transition.fromTo(
          `.${styles.cityVariant}`,
          {
            yPercent: 100,
            autoAlpha: 0,
          },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 2.5,
            ease: 'none',
          },
          1,
        )

        // Las ciudades aparecen después de las flores.
        transition.fromTo(
          `.${styles.cityVariants}`,
          {
            yPercent: 100,
            autoAlpha: 0,
          },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 2.0,
            ease: 'power1.out',
          },
          1,
        )
  
        // Personas: solo yPercent (sin xPercent)
        transition.fromTo(
          `.${styles.people}`,
          { yPercent: 100 },
          { yPercent: 0, duration: 2.2, ease: 'none' },
          2.7,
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
  
        // Primero aparece el cartel central
        transition.fromTo(
          `.${styles.signCenter}`,
          { yPercent: 80, autoAlpha: 0, scale: 0.92 },
          {
            yPercent: 0,
            autoAlpha: 1,
            scale: 0.85,
            duration: 1,
            ease: 'power1.out',
          },
          1.15,
        )
        
        // Después aparecen juntos los dos carteles laterales
        transition.fromTo(
          [
            `.${styles.signLeft}`,
            `.${styles.signRight}`,
          ],
          { yPercent: 80, autoAlpha: 0, scale: 0.92 },
          {
            yPercent: 0,
            autoAlpha: 1,
            scale: 0.85,
            duration: 1,
            ease: 'power1.out',
          },
          1.80,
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
          6,
        )

        // La escena 2 se desplaza más lentamente detrás del telón azul.
        transition.to(
          `.${styles.sceneTwo}`,
          {
            yPercent: -35,
            duration: 1.6,
            ease: 'none',
          },
          6,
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
          6,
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
          6.5,
        )

        // La imagen permanece oculta hasta que comienza la transición.
        transition.set(
          sceneFourRef.current,
          { opacity: 0 },
          0,
        )

        // La imagen queda visible detrás del telón azul.
        transition.set(
          sceneFourRef.current,
          { opacity: 1 },
          10.4,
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
          10.4,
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
          10.4,
        )

        // ESCENA 5: entrada del telón azul y revelado del mapa.
        // El telón azul asciende desde abajo.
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
          12,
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
          12,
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
          },
          13.6,
        )
        
        // La línea y el marcador avanzan sincronizados.
        transition.to(
          routeProgress,
          {
            value: 1,
            duration: 6.1,
            ease: 'none',
            onUpdate: updateMapMarker,
          },
          13,
        )       
      },
    )
  
    // Limpieza de matchMedia al revertir el context.
    return () => media.revert()
  }, experienceRef)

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
              src={`${ASSETS}/logo.png`}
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
        <section className={styles.sceneTwo} aria-label="Segunda escena">

          {/* VIDEO AMBIENTAL — PÁJAROS */}
          <video
            className={styles.skyVideo}
            src={`${ASSETS}/videos/pajaros01-web.mp4`}
            autoPlay
            muted
            playsInline
            aria-hidden="true"
            onLoadedMetadata={(event) => {
              event.currentTarget.currentTime = 2
            }}
            onEnded={(event) => {
              const video = event.currentTarget
              video.currentTime = 3
              video.play()
            }}
          />
        
          {/* CIUDADES — VARIANTES PARA COMPARACIÓN */}
          <img
            className={styles.cityVariant}
            src={`${ASSETS}/ciudad02.png`}
            alt=""
            aria-hidden="true"
          />
          
          {/* PERSONAS */}
          <img
            className={styles.people}
            src={`${ASSETS}/recursos-04.png`}
            alt="Grupo de personas"
            width="2531"
            height="1144"
          />

          {/* PASTO Y FLORES */}
          <img
            className={styles.flowers}
            src={`${ASSETS}/flores.png`}
            alt=""
            aria-hidden="true"
          />
        
          {/* CARTELES */}
          <div className={styles.signs}>
            <div className={`${styles.sign} ${styles.signLeft}`}>
              <div
                className={styles.signSurface}
                onPointerMove={handleSignPointerMove}
                onPointerLeave={handleSignPointerLeave}
              >
                <span>Habilidades blandas</span>
              </div>
            </div>
          
            <div className={`${styles.sign} ${styles.signCenter}`}>
              <div
                className={styles.signSurface}
                onPointerMove={handleSignPointerMove}
                onPointerLeave={handleSignPointerLeave}
              >
                <span>Productividad digital y análisis de datos</span>
              </div>
            </div>
          
            <div className={`${styles.sign} ${styles.signRight}`}>
              <div
                className={styles.signSurface}
                onPointerMove={handleSignPointerMove}
                onPointerLeave={handleSignPointerLeave}
              >
                <span>Normativas</span>
              </div>
            </div>
          </div>
        </section>

        {/* ESCENA 4: GRUPO */}
        <section
          className={styles.sceneFour}
          ref={sceneFourRef}
          aria-label="Nuestro equipo"
        >
          <img
            className={styles.groupImage}
            src={`${ASSETS}/grupo.png`}
            alt=""
          />
        </section>

        {/* ESCENA 1: telón que se desplaza hacia arriba */}
        <section className={styles.curtain} ref={curtainRef}>
          <img
            className={styles.background}
            src={`${ASSETS}/recursos-05.png`}
            alt=""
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
                    M 567.12 5.6 C 566.3050000000001 7.795, 561.6016666666667 15.133333333333333,
                    562.23 18.77 C 562.8583333333333 22.406666666666666, 568.5699999999999 24.473333333333336,
                    570.89 27.42 C 573.21 30.366666666666667, 576.9033333333333 34.005,
                    576.15 36.45 C 575.3966666666666 38.895, 567.8116666666667 38.70333333333333,
                    566.37 42.09 C 564.9283333333333 45.476666666666674, 567.5633333333333 52.693333333333335,
                    567.5 56.77 C 567.4366666666667 60.84666666666667, 565.1116666666667 63.72833333333333,
                    565.99 66.55 C 566.8683333333333 69.37166666666667, 569.3833333333333 71.81833333333333,
                    572.77 73.7 C 576.1566666666666 75.58166666666668, 584.3033333333333 75.27000000000001,
                    586.31 77.84 C 588.3166666666666 80.41, 587.0049999999999 86.29833333333335,
                    584.81 89.12 C 582.615 91.94166666666666, 576.6516666666666 93.20166666666667,
                    573.14 94.77 C 569.6283333333333 96.33833333333332, 564.4916666666667 95.89666666666668,
                    563.74 98.53 C 562.9883333333333 101.16333333333333, 566.435 106.49499999999999,
                    568.63 110.57 C 570.825 114.645, 576.2833333333333 118.96666666666667,
                    576.91 122.98 C 577.5366666666666 126.99333333333334, 575.0866666666666 132.58,
                    572.39 134.65 C 569.6933333333334 136.72, 563.3633333333333 132.955,
                    560.73 135.4 C 558.0966666666667 137.845, 556.5283333333334 144.74166666666667,
                    556.59 149.32 C 556.6516666666666 153.8983333333333, 562.1033333333334 159.04500000000002,
                    561.1 162.87 C 560.0966666666667 166.695, 553.0150000000001 168.2566666666667,
                    550.57 172.27 C 548.125 176.28333333333333, 545.8666666666666 183.68833333333333,
                    546.43 186.95 C 546.9933333333333 190.21166666666664, 552.9466666666667 188.455,
                    553.95 191.84 C 554.9533333333334 195.225, 554.2683333333334 202.99666666666667,
                    552.45 207.26 C 550.6316666666667 211.5233333333333, 543.5416666666666 211.90166666666664,
                    543.04 217.42 C 542.5383333333333 222.93833333333333, 546.6800000000001 233.28333333333333,
                    549.44 240.37 C 552.2 247.45666666666668, 559.35 255.36166666666668,
                    559.6 259.94 C 559.85 264.5183333333333, 554.1383333333334 267.40166666666664,
                    550.94 267.84 C 547.7416666666667 268.2783333333333, 543.0433333333333 260.94,
                    540.41 262.57 C 537.7766666666666 264.2, 535.015 271.9766666666667,
                    535.14 277.62 C 535.265 283.2633333333333, 542.6016666666667 291.0366666666667,
                    541.16 296.43 C 539.7183333333332 301.8233333333333, 528.245 303.2066666666667,
                    526.49 309.98 C 524.735 316.75333333333333, 530.4416666666666 329.60833333333335,
                    530.63 337.07 C 530.8183333333334 344.53166666666664, 529.815 349.5466666666667,
                    527.62 354.75 C 525.425 359.9533333333333, 518.4016666666666 363.65000000000003,
                    517.46 368.29 C 516.5183333333334 372.93, 519.9000000000001 376.50666666666666,
                    521.97 382.59 C 524.04 388.6733333333333, 529.0633333333333 398.01666666666665,
                    529.88 404.79 C 530.6966666666667 411.5633333333334, 527.31 416.14500000000004,
                    526.87 423.23 C 526.4300000000001 430.315, 526.3633333333333 440.0266666666667,
                    527.24 447.3 C 528.1166666666667 454.5733333333333, 534.1366666666667 461.79,
                    532.13 466.87 C 530.1233333333333 471.95, 517.0183333333334 471.1333333333333,
                    515.2 477.78 C 513.3816666666667 484.4266666666666, 521.9100000000001 500.5416666666667,
                    521.22 506.75 C 520.53 512.9583333333334, 513.945 510.45166666666665,
                    511.06 515.03 C 508.175 519.6083333333333, 504.5366666666667 527.5733333333334,
                    503.91 534.22 C 503.28333333333336 540.8666666666667, 505.9816666666667 546.0683333333333,
                    507.3 554.91 C 508.61833333333334 563.7516666666667, 509.5 580.6233333333333,
                    511.82 587.27 C 514.14 593.9166666666666, 517.8966666666666 589.9616666666666,
                    521.22 594.79 C 524.5433333333334 599.6183333333333, 527.37 611.5366666666666,
                    531.76 616.24 C 536.15 620.9433333333334, 543.045 622.1949999999999,
                    547.56 623.01 C 552.0749999999999 623.825, 554.3983333333333 618.8733333333333,
                    558.85 621.13 C 563.3016666666667 623.3866666666667, 571.6366666666667 630.3416666666666,
                    574.27 636.55 C 576.9033333333333 642.7583333333333, 574.1483333333333 651.2933333333333,
                    574.65 658.38 C 575.1516666666666 665.4666666666667, 576.8416666666667 675.6216666666667,
                    577.28 679.07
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
            </div>
          </div>
        </section>

      </div>
    </main>
  )
}

export default Demo
