import { BottomTimeline } from '../components/chrome/BottomTimeline'
import { LeftSidebar } from '../components/chrome/LeftSidebar'
import { RightHazards } from '../components/chrome/RightHazards'
import { TopBar } from '../components/chrome/TopBar'
import { ComparePanel } from '../components/panels/ComparePanel'
import { SettingsPanel } from '../components/panels/SettingsPanel'
import { SpaceScene } from '../components/viz/SpaceScene'
import { useStore } from '../state/store'
import './Command.css'

export function Command() {
  const { panel, selection } = useStore()

  return (
    <div className="command">
      <SpaceScene />
      <div className="command-chrome">
        <TopBar />
        {selection && <LeftSidebar />}
        <RightHazards />
        <BottomTimeline />
        {panel === 'compare' && <ComparePanel />}
        {panel === 'settings' && <SettingsPanel />}
      </div>
    </div>
  )
}
