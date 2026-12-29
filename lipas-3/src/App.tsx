import { Navigate, Route, Routes } from 'react-router-dom'
import { Command } from './pages/Command'
import { lazy, Suspense } from 'react'

const MoonGlobe = lazy(() => import('./pages/MoonGlobe').then((m) => ({ default: m.MoonGlobe })))
import { StoreProvider } from './state/store'

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Suspense fallback={null}><MoonGlobe /></Suspense>} />
        <Route path="/moon" element={<Navigate to="/" replace />} />
        <Route path="/command" element={<Command />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </StoreProvider>
  )
}
