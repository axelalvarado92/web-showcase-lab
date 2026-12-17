import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { createIntroWave } from './introWave'
import styles from './Drift.module.css'
import Header from './Header'

gsap.registerPlugin(ScrollTrigger)

const services = [
  {
    id: 'web',
    number: '01',
    name: 'Diseño web',
    color: '#439a91',
    textColor: '#FFFFFF',
    type: 'image',
    src: '/demos/drift/images/diseñoweb.jpg',
  },
  {
    id: 'creative',
    number: '02',
    name: 'Diseño creativo',
    color: '#f9b04c',
    textColor: '#171717',
    type: 'image',
    src: '/demos/drift/images/diseño-creativo.jpg',
  },
  {
    id: 'marketing',
    number: '03',
    name: 'Marketing digital',
    color: '#fcdec4',
    textColor: '#171717',
    type: 'image',
    src: '/demos/drift/images/marketing-digital.jpg',
  },
  {
    id: 'motion-graphics',
    number: '04',
    name: 'Motion graphics',
    color: '#fcdec4',
    textColor: '#171717',
    type: 'video',
    src: '/demos/drift/videos/motion-graphics.mp4',
  },
]

const aboutText =
  'Creemos que el trabajo creativo requiere un enfoque. Por eso dedicamos a cada proyecto toda nuestra atención. Creamos marcas desde cero o llevamos las existentes al siguiente nivel.'

function Drift() {
  const sectionRef = useRef(null)
  const nextSceneRef = useRef(null)
  const introOverlayRef = useRef(null)
  const introTextRef = useRef(null)
  const introLogoRef = useRef(null)
  const introLogoImgRef = useRef(null)
  const motionVideoRef = useRef(null)
  const servicesSceneRef = useRef(null)
  const servicesHeaderRef = useRef(null)
  const serviceCardsRef = useRef([])
  const sceneContentRef = useRef(null)
  const muralSceneRef = useRef(null)
  const muralImageRef = useRef(null)
  const muralHorizontalLineRef = useRef(null)
  const muralVerticalLineRef = useRef(null)
  const processSceneRef = useRef(null)
  const processTitleRef = useRef(null)
  const processBarsRef = useRef([])
  const processDescriptionsRef = useRef([]) 

  const [activeService, setActiveService] = useState(null)
  const [introComplete, setIntroComplete] = useState(false)
  const processSteps = [
    {
      id: 'discovery',
      name: 'Descubrimiento',
      description:
        'Comprendemos el negocio, sus objetivos y las necesidades de las personas para identificar oportunidades.',
      color: '#439a91',
      textColor: '#FFFFFF',
    },
    {
      id: 'strategy',
      name: 'Estrategia',
      description:
        'Definimos el enfoque, las prioridades y el plan de acción para alcanzar los objetivos establecidos.',
      color: '#f9b04c',
      textColor: '#171717',
    },
    {
      id: 'development',
      name: 'Diseño y desarrollo',
      description:
        'Diseñamos y construimos soluciones digitales, cuidando la experiencia, la identidad y el funcionamiento.',
      color: '#439a91',
      textColor: '#FFFFFF',
    },
    {
      id: 'evolution',
      name: 'Lanzamiento y evolución',
      description:
        'Implementamos la solución, analizamos sus resultados y realizamos mejoras para acompañar su crecimiento.',
      color: '#f9b04c',
      textColor: '#171717',
    },
  ]

  useLayoutEffect(() => {
    const canvas = introOverlayRef.current
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches
    const wave = prefersReducedMotion ? null : createIntroWave(canvas)

    if (!wave) {
      gsap.set(canvas, { autoAlpha: 0 })
      setIntroComplete(true)
      return
    }

    const html = document.documentElement
    const body = document.body
    const previousHtmlOverflow = html.style.overflow
    const previousBodyOverflow = body.style.overflow

    const unlockScroll = () => {
      html.style.overflow = previousHtmlOverflow
      body.style.overflow = previousBodyOverflow
    }

    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'

    const state = { progress: 0 }
    let timeline
    const draw = () => wave.render(state.progress, timeline.time())

    const context = gsap.context(() => {
      gsap.set(canvas, { autoAlpha: 1 })
      gsap.set(introTextRef.current, {
        y: 24,
        autoAlpha: 0,
        filter: 'blur(10px)',
      })

      timeline = gsap.timeline({
        onUpdate: draw,
        onComplete: () => {
          gsap.set(canvas, { autoAlpha: 0 })
          unlockScroll()
          setIntroComplete(true)
        },
      })

      // 1. El logo se llena como una marea
      gsap.set(introLogoRef.current, {
        autoAlpha: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
      })
      
      timeline.fromTo(
        introLogoImgRef.current,
        { maskPosition: '0% 0%' },
        { maskPosition: '200% 100%', duration: 1.6, ease: 'power1.inOut' },
        0.2
      )
      
      // 2. La ola revela el video
      timeline.to(state, { progress: 1, duration: 3.6, ease: 'sine.inOut' }, 1.8)
      
      // 3. La ola se lleva el logo
      timeline.to(
        introLogoRef.current,
        {
          clipPath: 'inset(0% 100% 0% 0%)',
          x: -60,
          filter: 'blur(8px)',
          duration: 1.1,
          ease: 'none',
        },
        3
      )
      
      // 4. Aparece el texto
      timeline.to(
        introTextRef.current,
        { y: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 0.8, ease: 'power3.out' },
        5
      )
    }, sectionRef)

    draw()

    return () => {
      unlockScroll()
      context.revert()
      wave.destroy()
    }
  }, [])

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

      gsap.set(nextSceneRef.current, {
        xPercent: 100,
      })

      gsap.set(servicesHeaderRef.current, {
        y: 200,
        autoAlpha: 0,
      })
      
      gsap.set(serviceCardsRef.current, {
        y: 200,
        autoAlpha: 0,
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
          end: '+=1430%',
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      })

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
      
      // ESCENA 2 → 3: el telón completo sube verticalmente.
      timeline.to(
        nextSceneRef.current,
        {
          yPercent: -100,
          ease: 'none',
          duration: 1.8,
        },
        2.8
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

      // ESCENA 3: entrada progresiva del contenido.
      timeline.to(
        servicesHeaderRef.current,
        {
          y: 0,
          autoAlpha: 1,
          ease: 'none',
          duration: 0.8,
        },
        3.7
      )
      
      timeline.to(
        serviceCardsRef.current,
        {
          y: 0,
          autoAlpha: 1,
          ease: 'none',
          duration: 0.8,
          stagger: 0.45,
        },
        4.1
      )

      // ESCENA 3 → 4: desplazamiento vertical continuo.

      // Servicios y encabezado salen juntos.
      timeline.to(
        servicesSceneRef.current,
        {
          yPercent: -100,
          ease: 'none',
          duration: 1.4,
        },
        6.6
      )
      
      timeline.to(
        servicesHeaderRef.current,
        {
          yPercent: -100,
          ease: 'none',
          duration: 1.4,
        },
        6.6
      )
      
      // El mural entra exactamente al mismo tiempo.
      timeline.to(
        muralSceneRef.current,
        {
          yPercent: 0,
          ease: 'none',
          duration: 1.4,
        },
        6.6
      )
      
      // Revelado de la imagen desde abajo hacia arriba.
      timeline.to(
        muralImageRef.current,
        {
          clipPath: 'inset(0% 0 0 0)',
          ease: 'none',
          duration: 1.4,
        },
        7.1
      )

      // Las líneas editoriales se dibujan progresivamente.
      timeline.to(
        muralVerticalLineRef.current,
        {
          scaleY: 1,
          ease: 'none',
          duration: 1,
        },
        7.6
      )
      
      timeline.to(
        muralHorizontalLineRef.current,
        {
          scaleX: 1,
          ease: 'none',
          duration: 1,
        },
        8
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
        9.5
      )
      
      timeline.to(
        processSceneRef.current,
        {
          yPercent: 0,
          ease: 'none',
          duration: 1.4,
        },
        9.5
      )
      
      // La imagen desaparece desde abajo hacia arriba.
      timeline.to(
        muralImageRef.current,
        {
          clipPath: 'inset(0 0 100% 0)',
          ease: 'none',
          duration: 1.4,
        },
        9.5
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
        10.3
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
        10.6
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
        11.5
      )

      // Hace lugar en el scroll: atrasa todo lo que viene después
      timeline.shiftChildren(3.6, true, 2.4)
      
      const chars = sceneContentRef.current.querySelectorAll('[data-char]')
      const WAVE = 8 // letras afectadas a cada lado
      
      const toActive = gsap.utils.interpolate('#f9a87f', '#ff5500')
      const fromActive = gsap.utils.interpolate('#171717', '#ff5500')
      
      const sweep = { p: 0 }
      const paint = () => {
        const head = -WAVE + sweep.p * (chars.length - 1 + WAVE * 2)
      
        chars.forEach((char, i) => {
          const distance = i - head
          const k = Math.max(0, 1 - Math.abs(distance) / WAVE)
      
          char.style.color = distance > 0 ? toActive(k) : fromActive(k)
          char.style.transform = `translateY(${-0.06 * k}em) scale(${1 + 0.18 * k})`
        })
      }
      
      paint()
      timeline.to(sweep, { p: 1, duration: 3.9, ease: 'none', onUpdate: paint }, 2.2)
    }, section)

    return () => context.revert()
  }, [])

  // Recalcula las medidas cuando se desbloquea el scroll.
  useEffect(() => {
    if (introComplete) ScrollTrigger.refresh()
  }, [introComplete])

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
      <Header ready={introComplete} />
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

        {/* Presentación inicial DRIFT */}

        <canvas
          ref={introOverlayRef}
          className={styles.introCanvas}
          aria-hidden="true"
        />

        <div ref={introLogoRef} className={styles.introLogo} aria-hidden="true">
          <img
            ref={introLogoImgRef}
            src="/demos/drift/images/logo-transparent.png"
            alt=""
          />
        </div>

        {/* Texto de la primera escena */}
        <div
          ref={introTextRef}
          className={styles.introText}
        >
          <span className={styles.introEyebrow}>
            INDEPENDENT CREATIVE STUDIO
          </span>
        
          <h2 className={styles.introTitle}>
            Design with a
            <br />
            sense of freedom
          </h2>
        
          <p className={styles.introDescription}>
            Brand identity, digital design and visual storytelling
          </p>
        
          <a href="#contact" className={styles.introLink}>
            LET'S TALK <span aria-hidden="true">↗</span>
          </a>
        </div>

        {/* Segunda escena: telón editorial */}
        <div ref={nextSceneRef} className={styles.nextScene}>
          <div ref={sceneContentRef} className={styles.sceneContent}>
            <h2 className={styles.aboutTitle}>Sobre nosotros</h2>
        
            <p className={styles.aboutText}>
              <span className={styles.srOnly}>{aboutText}</span>
              <span aria-hidden="true">
                {aboutText.split(' ').map((word, i) => (
                  <span key={i}>
                    <span className={styles.word}>
                      {[...word].map((char, j) => (
                        <span key={j} data-char className={styles.char}>{char}</span>
                      ))}
                    </span>{' '}
                  </span>
                ))}
              </span>
            </p>
          </div>
        </div>
  
        {/* Encabezado superpuesto de servicios */}
        <div
          ref={servicesHeaderRef}
          className={styles.servicesHeaderOverlay}
        >
          <header className={styles.servicesHeader}>
            <h2>Nuestros servicios</h2>
            <span>WHAT WE DO — 01/04</span>
          </header>
        </div>

        {/* Tercera escena: servicios */}
        <div
          ref={servicesSceneRef}
          className={styles.servicesScene}
        >
          {/* Reserva el espacio del encabezado superpuesto */}
          <div
            className={styles.servicesHeaderSpacer}
            aria-hidden="true"
          />

          <div className={styles.servicesGrid}>
            {services.map((service, index) => {
              const isActive = activeService === service.id

              return (
                <div
                  key={service.id}
                  ref={(element) => {
                    serviceCardsRef.current[index] = element
                  }}
                  className={styles.serviceCardReveal}
                >
                  <button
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

                    <span
                      className={styles.serviceArrow}
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </button>
                </div>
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