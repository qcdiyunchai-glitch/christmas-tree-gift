import { Component, lazy, Suspense, type ReactNode } from 'react';
import UI from './components/UI';
import SceneFallback from './components/SceneFallback';
import './index.css';

const Scene = lazy(() => import('./components/Scene'));

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <SceneFallback /> : this.props.children;
  }
}

export default function App() {
  return (
    <UI scene={
      <SceneBoundary>
        <Suspense fallback={<SceneFallback />}>
          <Scene />
        </Suspense>
      </SceneBoundary>
    } />
  );
}
