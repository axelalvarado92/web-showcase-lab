
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Drift.module.css'

gsap.registerPlugin(ScrollTrigger)

const services = [
  {
    id: 'web',
    number: '01',
    name: 'Diseño web',
    color: '#176B50',
    textColor: '#FFFFFF',
    type: 'image',
    src: '/demos/drift/images/diseñoweb.jpg',
  },
  {
    id: 'creative',
    number: '02',
    name: 'Diseño creativo',
    color: '#EBCB45',
    textColor: '#171717',
    type: 'image',
    src: '/demos/drift/images/diseño-creativo.jpg',
  },
  {
    id: 'marketing',
    number: '03',
    name: 'Marketing digital',
    color: '#E8E8E8',
    textColor: '#171717',
    type: 'image',
    src: '/demos/drift/images/marketing-digital.jpg',
  },
  {
    id: 'motion-graphics',
    number: '04',
    name: 'Motion graphics',
    color: '#D8D8D8',
    textColor: '#171717',
    type: 'video',
    src: '/demos/drift/videos/motion-graphics.mp4',
  },
]

function Drift() {
  const sectionRef = useRef(null)
  const leftCurtainRef = useRef(null)
  const rightCurtainRef = useRef(null)
  const nextSceneRef = useRef(null)
  const sceneContentRef = useRef(null)
  const motionVideoRef = useRef(null)
  const servicesSceneRef = useRef(null)
  const scene1ContentRef = useRef(null)
  const wavePathRef = useRef(null)
  const muralSceneRef = useRef(null)
  const muralImageRef = useRef(null)
  const muralHorizontalLineRef = useRef(null)
  const muralVerticalLineRef = useRef(null)
  const processSceneRef = useRef(null)
  const processTitleRef = useRef(null)
  const processBarsRef = useRef([])
  const processDescriptionsRef = useRef([])  

  const [activeService, setActiveService] = useState(null)
  const processSteps = [
    {
      id: 'discovery',
      name: 'Descubrimiento',
      description:
        'Comprendemos el negocio, sus objetivos y las necesidades de las personas para identificar oportunidades.',
      color: '#176B50',
      textColor: '#FFFFFF',
    },
    {
      id: 'strategy',
      name: 'Estrategia',
      description:
        'Definimos el enfoque, las prioridades y el plan de acción para alcanzar los objetivos establecidos.',
      color: '#EBCB45',
      textColor: '#171717',
    },
    {
      id: 'development',
      name: 'Diseño y desarrollo',
      description:
        'Diseñamos y construimos soluciones digitales, cuidando la experiencia, la identidad y el funcionamiento.',
      color: '#176B50',
      textColor: '#FFFFFF',
    },
    {
      id: 'evolution',
      name: 'Lanzamiento y evolución',
      description:
        'Implementamos la solución, analizamos sus resultados y realizamos mejoras para acompañar su crecimiento.',
      color: '#EBCB45',
      textColor: '#171717',
    },
  ]

  // Controla la reproducción del video de Motion Graphics.
  useEffect(() => {
    const video = motionVideoRef.current

    if (!video) return

    if (activeService === 'motion-graphics') {
      video.play().catch(() => {
        // La reproducción puede estar bloqueada por el navegador.
      })
    } else {
      video.pause()
      video.currentTime = 0
    }
  }, [activeService])

  useLayoutEffect(() => {
    const section = sectionRef.current

    if (!section) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (prefersReducedMotion) return

    const context = gsap.context(() => {
      gsap.set(leftCurtainRef.current, {
        xPercent: -8,
      })

      gsap.set(rightCurtainRef.current, {
        xPercent: 8,
      })

      gsap.set(nextSceneRef.current, {
        xPercent: 100,
      })

      gsap.set(servicesSceneRef.current, {
        autoAlpha: 0,
      })

      gsap.set(muralSceneRef.current, {
        yPercent: 100,
      })
      
      gsap.set(muralImageRef.current, {
        clipPath: 'inset(75% 0 0 0)',
      })

      gsap.set(muralHorizontalLineRef.current, {
        scaleX: 0,
        transformOrigin: 'left center',
      })
      
      gsap.set(muralVerticalLineRef.current, {
        scaleY: 0,
        transformOrigin: 'center top',
      })

      // Estado inicial de la escena 5.
      gsap.set(processSceneRef.current, {
        yPercent: 100,
      })
      
      gsap.set(processTitleRef.current, {
        y: 25,
        autoAlpha: 0,
      })
      
      gsap.set(processBarsRef.current, {
        scaleX: 0,
        transformOrigin: 'left center',
      })
      
      gsap.set(processDescriptionsRef.current, {
        clipPath: 'inset(0 0 100% 0)',
      })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=1120%',
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      })

      // ESCENA 1: apertura de las cortinas.
      timeline
        .to(
          leftCurtainRef.current,
          {
            xPercent: -108,
            ease: 'none',
            duration: 1,
          },
          0
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 108,
            ease: 'none',
            duration: 1,
          },
          0
        )

      // El texto cambia de oscuro a claro mientras se abre el video.
      timeline.to(
        scene1ContentRef.current,
        {
          color: '#f5f1e8',
          ease: 'none',
          duration: 1,
        },
        0
      )

      // ESCENA 2: entrada de la cortina desde la derecha.
      timeline.to(
        nextSceneRef.current,
        {
          xPercent: -16.6667,
          ease: 'none',
          duration: 1.3,
        },
        1.1
      )

      // El contenido acompaña la entrada a otra velocidad.
      timeline.fromTo(
        sceneContentRef.current,
        {
          y: 70,
          autoAlpha: 0.5,
        },
        {
          y: -25,
          autoAlpha: 1,
          ease: 'none',
          duration: 1.1,
        },
        1.55
      )

      // La escena 3 queda visible debajo del telón,
      // cubriendo el video antes de que comience a levantarse.
      timeline.set(
        servicesSceneRef.current,
        {
          autoAlpha: 1,
        },
        2.4
      )

      // El texto de la escena 1 desaparece definitivamente.
      timeline.set(
        scene1ContentRef.current,
        {
          autoAlpha: 0,
        },
        2.4
      )

      // ESCENA 2 → 3: primera elevación de la ola.
      timeline.to(
        wavePathRef.current,
        {
          attr: {
            d: `
              M 0.166667 0
              L 1 0
              L 1 1
              C 0.82 0.78, 0.68 0.68, 0.52 0.72
              C 0.34 0.76, 0.18 0.95, 0 1
              Z
            `,
          },
          ease: 'none',
          duration: 0.35,
        },
        2.8
      )
      
      // La onda continúa elevándose.
      timeline.to(
        wavePathRef.current,
        {
          attr: {
            d: `
              M 0.166667 0
              L 1 0
              L 1 1
              C 0.82 0.75, 0.68 0.63, 0.52 0.67
              C 0.34 0.72, 0.18 0.86, 0 0.92
              Z
            `,
          },
          ease: 'none',
          duration: 0.35,
        },
        3.15
      )
      
      // Finalmente, el telón desaparece hacia arriba.
      timeline.to(
        wavePathRef.current,
        {
          attr: {
            d: `
              M 0.166667 0
              L 1 0
              L 1 0
              C 0.75 0, 0.5 0, 0.25 0
              C 0.15 0, 0.05 0, 0 0
              Z
            `,
          },
          ease: 'none',
          duration: 1.1,
        },
        3.5
      )

      // El texto sube más lentamente que el borde del telón.
      timeline.to(
        sceneContentRef.current,
        {
          y: -130,
          ease: 'none',
          duration: 1.8,
        },
        2.8
      )

      // ESCENA 3 → 4: desplazamiento vertical continuo.
      timeline.to(
        servicesSceneRef.current,
        {
          yPercent: -100,
          ease: 'none',
          duration: 1.4,
        },
        4.6
      )
      
      timeline.to(
        muralSceneRef.current,
        {
          yPercent: 0,
          ease: 'none',
          duration: 1.4,
        },
        4.6
      )
      
      // Revelado de la imagen desde abajo hacia arriba.
      timeline.to(
        muralImageRef.current,
        {
          clipPath: 'inset(0% 0 0 0)',
          ease: 'none',
          duration: 1.4,
        },
        4.6
      )

      // Las líneas editoriales se dibujan progresivamente.
      timeline.to(
        muralVerticalLineRef.current,
        {
          scaleY: 1,
          ease: 'none',
          duration: 1,
        },
        5.4
      )
      
      timeline.to(
        muralHorizontalLineRef.current,
        {
          scaleX: 1,
          ease: 'none',
          duration: 1,
        },
        5.5
      )

      // ESCENA 4 → 5: salida del mural y entrada del proceso.

      // El mural sube mientras la escena 5 ocupa su lugar.
      timeline.to(
        muralSceneRef.current,
        {
          yPercent: -100,
          ease: 'none',
          duration: 1.4,
        },
        6.5
      )
      
      timeline.to(
        processSceneRef.current,
        {
          yPercent: 0,
          ease: 'none',
          duration: 1.4,
        },
        6.5
      )
      
      // La imagen desaparece desde abajo hacia arriba.
      timeline.to(
        muralImageRef.current,
        {
          clipPath: 'inset(0 0 100% 0)',
          ease: 'none',
          duration: 1.4,
        },
        6.5
      )

      // ESCENA 5: aparición del título.
      timeline.to(
        processTitleRef.current,
        {
          y: 0,
          autoAlpha: 1,
          ease: 'none',
          duration: 0.5,
        },
        7.3
      )
      
      // Las cuatro etapas aparecen en orden.
      timeline.to(
        processBarsRef.current,
        {
          scaleX: 1,
          ease: 'none',
          duration: 0.55,
          stagger: 0.3,
        },
        8.3
      )
      
      // Las descripciones aparecen de arriba hacia abajo,
      // siguiendo el orden de las etapas.
      timeline.to(
        processDescriptionsRef.current,
        {
          clipPath: 'inset(0 0 0% 0)',
          ease: 'none',
          duration: 0.55,
          stagger: 0.3,
        },
        9.65
      )
    }, section)

    return () => context.revert()
  }, [])

  function handleServicePointerEnter(service, event) {
    if (event.pointerType === 'mouse') {
      setActiveService(service.id)
    }
  }

  function handleServicePointerLeave(event) {
    if (event.pointerType === 'mouse') {
      setActiveService(null)
    }
  }

  function handleServiceClick(serviceId) {
    if (window.matchMedia('(hover: none)').matches) {
      setActiveService((current) =>
        current === serviceId ? null : serviceId
      )
    }
  }

  return (
    <main className={styles.page}>
      <section
        ref={sectionRef}
        className={styles.hero}
        aria-label="DRIFT - Independent Creative and Digital Studio"
      >
        <video
          className={styles.video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        >
          <source
            src="/demos/drift/videos/surf.mp4"
            type="video/mp4"
          />
        </video>

        {/* Primera escena: cortinas de apertura */}
        <div
          ref={leftCurtainRef}
          className={`${styles.curtain} ${styles.curtainLeft}`}
          aria-hidden="true"
        />

        <div
          ref={rightCurtainRef}
          className={`${styles.curtain} ${styles.curtainRight}`}
          aria-hidden="true"
        />

        {/* Texto de la primera escena */}
        <div
          ref={scene1ContentRef}
          className={styles.scene1Content}
        >
          <span className={styles.scene1Eyebrow}>
            INDEPENDENT CREATIVE STUDIO
          </span>
        
          <h2 className={styles.scene1Title}>
            Design with a
            <br />
            sense of freedom
          </h2>
        
          <p className={styles.scene1Description}>
            Brand identity, digital design and visual storytelling
          </p>
        
          <a href="#contact" className={styles.scene1Link}>
            LET'S TALK <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Segunda escena: telón editorial */}
        <div
          ref={nextSceneRef}
          className={styles.nextScene}
        ><svg
            className={styles.clipDefinitions}
            aria-hidden="true"
          >
            <defs>
              <clipPath
                id="nextSceneWaveClip"
                clipPathUnits="objectBoundingBox"
              >
                <path
                  ref={wavePathRef}
                  d="
                    M 0.166667 0
                    L 1 0
                    L 1 1
                    C 0.75 1, 0.5 1, 0.25 1
                    C 0.15 1, 0.05 1, 0 1
                    Z
                  "
                />
              </clipPath>
            </defs>
          </svg>


          <div
            ref={sceneContentRef}
            className={styles.sceneContent}
          >
            <div className={styles.sceneTitle}>
              <h1>
                WE MAKE
                <br />
                DIGITAL
                <br />
                MATTER.
              </h1>
            </div>

            <div className={styles.sceneDescription}>
              <p>
                Somos un estudio creativo digital. Diseñamos
                experiencias, construimos plataformas y desarrollamos
                identidades para marcas que buscan expresarse de otra
                manera.
              </p>

              <a
                href="#portfolio"
                className={styles.portfolioLink}
              >
                Ver nuestro trabajo
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>

        {/* Tercera escena: servicios */}
        <div
            ref={servicesSceneRef}
            className={styles.servicesScene}
          >
          <header className={styles.servicesHeader}>
            <h2>Nuestros servicios</h2>
            <span>WHAT WE DO — 01/04</span>
          </header>

          <div className={styles.servicesGrid}>
            {services.map((service) => {
              const isActive = activeService === service.id

              return (
                <button
                  key={service.id}
                  type="button"
                  className={`${styles.serviceCard} ${
                    isActive ? styles.serviceCardActive : ''
                  }`}
                  style={{
                    '--card-color': service.color,
                    '--card-text-color': service.textColor,
                  }}
                  aria-pressed={isActive}
                  onPointerEnter={(event) =>
                    handleServicePointerEnter(service, event)
                  }
                  onPointerLeave={handleServicePointerLeave}
                  onFocus={() => setActiveService(service.id)}
                  onBlur={() => setActiveService(null)}
                  onClick={() => handleServiceClick(service.id)}
                >
                  {service.type === 'image' ? (
                    <img
                      className={styles.serviceMedia}
                      src={service.src}
                      alt=""
                      loading="lazy"
                      aria-hidden="true"
                    />
                  ) : (
                    <video
                      ref={motionVideoRef}
                      className={styles.serviceMedia}
                      src={service.src}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-hidden="true"
                    />
                  )}

                  <span className={styles.serviceNumber}>
                    {service.number}
                  </span>

                  <span className={styles.serviceName}>
                    {service.name}
                  </span>

                  <span className={styles.serviceArrow} aria-hidden="true">
                    ↗
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        {/* Cuarta escena: mural */}
        <div
          ref={muralSceneRef}
          className={styles.muralScene}
        >
          <div
            ref={muralImageRef}
            className={styles.muralImage}
          >
            <img
              className={styles.muralImageMedia}
              src="/demos/drift/images/drift-mural.jpeg"
              alt="Mural de DRIFT"
            />
        
            <span
              ref={muralHorizontalLineRef}
              className={`${styles.muralLine} ${styles.muralLineHorizontal}`}
              aria-hidden="true"
            />
        
            <span
              ref={muralVerticalLineRef}
              className={`${styles.muralLine} ${styles.muralLineVertical}`}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Quinta escena: proceso de trabajo */}
        <div
          ref={processSceneRef}
          className={styles.processScene}
        >
          <div className={styles.processContent}>
            <header className={styles.processHeader}>
              <h2
                ref={processTitleRef}
                className={styles.processTitle}
              >
                El proceso
              </h2>

              <p>
                Transformamos ideas en soluciones digitales
                mediante un proceso de trabajo estratégico y colaborativo.
              </p>
            </header>

            <div className={styles.processTimeline}>
              {processSteps.map((step, index) => (
                <div
                  className={styles.processBarRow}
                  key={step.id}
                >
                  <div
                    ref={(element) => {
                      processBarsRef.current[index] = element
                    }}
                    className={styles.processBar}
                    style={{
                      '--bar-color': step.color,
                      '--bar-text-color': step.textColor,
                    }}
                  >
                    <span>{step.name}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.processDescriptions}>
              {processSteps.map((step, index) => (
                <div
                  key={step.id}
                  ref={(element) => {
                    processDescriptionsRef.current[index] = element
                  }}
                  className={styles.processDescription}
                >
                  <h3>{step.name}</h3>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Drift