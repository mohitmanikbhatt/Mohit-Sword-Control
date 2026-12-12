import { SwordScene } from './three/SwordScene';
import { HudOverlay } from './components/HudOverlay';

export function App() {
  return (
    <main className="app-root">
      <SwordScene />
      <HudOverlay />
    </main>
  );
}

export default App;
