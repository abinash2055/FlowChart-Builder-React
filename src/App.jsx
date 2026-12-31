
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import Home from './pages/Home'
import Projects from './pages/Projects'
import Editor from './pages/Editor'

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Landing Page */}
        <Route
          path="/"
          element={<Home />}
        />

        {/* Projects Dashboard */}
        <Route
          path="/projects"
          element={<Projects />}
        />

        {/* Diagram Editor */}
        <Route
          path="/editor"
          element={<Editor />}
        />

        {/* Unknown Routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App
