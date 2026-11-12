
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
            end: '+=700%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        })
  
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

      </div>
    </main>
  )
}

export default Demo
