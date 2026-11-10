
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
              end: '+=250%',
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

          // Las personas ascienden más lentamente que el telón.
          transition.to(
            `.${styles.people}`,
            {
              yPercent: -100,
              duration: 3,
              ease: 'none',
            },
            0,
          )

          // El título se deforma y retrocede en profundidad.
          transition.to(
            titleStretchRef.current,
            {
              scaleY: 1.20,
              duration: 1,
              ease: 'none',
              transformOrigin: '50% 50%',
            },
            0,
          )

          return () => {
            intro.kill()
            transition.scrollTrigger?.kill()
            transition.kill()
          }
        },
      )

      return () => media.revert()
    }, experienceRef)

    return () => context.revert()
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
          <img
            className={styles.people}
            src={`${ASSETS}/recursos-04.png`}
            alt="Grupo de personas"
          />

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
