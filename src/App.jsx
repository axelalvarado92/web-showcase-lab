import { Navigate, Route, Routes } from 'react-router-dom'
import Demo from './demos/seamos-mas/Demo.jsx'
import NotFound from './pages/NotFound.jsx'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/demo/seamos-mas" replace />}
      />

      <Route path="/demo/seamos-mas" element={<Demo />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
