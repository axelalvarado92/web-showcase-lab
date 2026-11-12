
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

  const [headerVisible, setHeaderVisible] = useState(true)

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
          3.5,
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
              <span>Habilidades blandas</span>
            </div>
        
            <div className={`${styles.sign} ${styles.signCenter}`}>
              <span>Productividad digital y análisis de datos</span>
            </div>
        
            <div className={`${styles.sign} ${styles.signRight}`}>
              <span>Normativas</span>
            </div>
          </div>
        
          {/* Aquí incorporaremos el nuevo fondo y el pasto. */}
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

      </div>
    </main>
  )
}

export default Demo
