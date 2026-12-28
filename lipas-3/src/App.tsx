import { Navigate, Route, Routes } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { Command } from './pages/Command'
import { lazy, Suspense } from 'react'

const MoonGlobe = lazy(() => import('./pages/MoonGlobe').then((m) => ({ default: m.MoonGlobe })))
import { StoreProvider } from './state/store'

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/command" element={<Command />} />
        <Route path="/moon" element={<Suspense fallback={null}><MoonGlobe /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </StoreProvider>
  )
}
