import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <main>
      <h1>Página no encontrada</h1>
      <p>La dirección que intentaste visitar no existe.</p>
      <Link to="/demo/seamos-mas">Ir a Seamos Más</Link>
    </main>
  )
}

export default NotFound
