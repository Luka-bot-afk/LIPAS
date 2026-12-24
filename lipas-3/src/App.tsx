import { Navigate, Route, Routes } from 'react-router-dom'
import { Landing } from './pages/Landing'
import { Command } from './pages/Command'
import { MoonGlobe } from './pages/MoonGlobe'
import { StoreProvider } from './state/store'

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/command" element={<Command />} />
        <Route path="/moon" element={<MoonGlobe />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </StoreProvider>
  )
}
