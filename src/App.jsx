import { Navigate, Route, Routes } from 'react-router-dom'
import Demo from './demos/seamos-mas/Demo.jsx'
import Drift from './demos/drift/Drift.jsx'
import NotFound from './pages/NotFound.jsx'
import RouteEditor from './demos/seamos-mas/route-editor/RouteEditor.jsx'

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/demo/seamos-mas" replace />}
      />

      <Route path="/demo/seamos-mas" element={<Demo />} />
      <Route
        path="/demo/seamos-mas/route-editor"
        element={<RouteEditor />}
      />

      <Route path="/demo/drift" element={<Drift />} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App