import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import styles from './Drift.module.css'

gsap.registerPlugin(ScrollTrigger)

function Drift() {
  const sectionRef = useRef(null)
  const leftCurtainRef = useRef(null)
  const rightCurtainRef = useRef(null)
  const nextSceneRef = useRef(null)
  const sceneContentRef = useRef(null)

  useLayoutEffect(() => {
    const section = sectionRef.current

    if (!section) return

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (prefersReducedMotion) return

    const context = gsap.context(() => {
      // Primera escena: cortinas ligeramente separadas.
      gsap.set(leftCurtainRef.current, {
        xPercent: -8,
      })

      gsap.set(rightCurtainRef.current, {
        xPercent: 8,
      })

      // Segunda escena: cortina inicialmente fuera de pantalla.
      gsap.set(nextSceneRef.current, {
        xPercent: 100,
      })

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=250%',
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      })

      // 1. Revelar el video.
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

      // 2. La nueva cortina cubre el video desde la derecha.
      timeline.to(
        nextSceneRef.current,
        {
          xPercent: -16.6667,
          ease: 'none',
          duration: 1.3,
        },
        1.1
      )

      // 3. El contenido se desplaza a otra velocidad.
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
    }, section)

    return () => context.revert()
  }, [])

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

        {/* Cortinas de la primera escena */}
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

        {/* Segunda escena */}
        <div
          ref={nextSceneRef}
          className={styles.nextScene}
        >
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
      </section>
    </main>
  )
}

export default Drift