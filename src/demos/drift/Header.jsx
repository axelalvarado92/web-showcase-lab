import { useEffect, useState } from 'react'
import styles from './header.module.css'

const links = ['Home', 'Work', 'Profile', 'Skills', 'Contact']

function Header({ ready }) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY

    const handleScroll = () => {
      const y = window.scrollY

      // Ignora movimientos muy chicos
      if (Math.abs(y - lastY) < 4) return

      setHidden(y > lastY && y > 40)
      lastY = y
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={`${styles.header} ${!ready || hidden ? styles.hidden : ''}`}
    >
      <img
        className={styles.logo}
        src="/demos/drift/images/logo-transparent.png"
        alt="DRIFT"
      />
      <nav className={styles.nav} aria-label="Principal">
        {links.map((link) => (
          <a
            key={link}
            href={link === 'Home' ? '#' : `#${link.toLowerCase()}`}
          >
            {link}
          </a>
        ))}
      </nav>

    </header>
  )
}

export default Header