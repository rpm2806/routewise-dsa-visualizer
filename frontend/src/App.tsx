import React, { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { VisualizerPage } from './pages/VisualizerPage';
import { ComparePage } from './pages/ComparePage';
import { LearnPage } from './pages/LearnPage';
import { GRAPH_PRESETS } from './graph/presets';
import { initWasmEngine } from './services/wasmEngine';
import type { GraphData, PageRoute } from './types/graph';

export const App: React.FC = () => {
  const initialPreset = GRAPH_PRESETS[0];
  const [currentPage, setCurrentPage] = useState<PageRoute>('landing');
  const [graph, setGraph] = useState<GraphData>(() => structuredClone(initialPreset.graph));
  const [source, setSource] = useState<string>(initialPreset.defaultSource);
  const [destination, setDestination] = useState<string>(initialPreset.defaultDestination);
  const [wasmReady, setWasmReady] = useState(false);
  const [wasmError, setWasmError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    initWasmEngine()
      .then(() => {
        if (active) {
          setWasmReady(true);
          setWasmError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setWasmError(err instanceof Error ? err.message : 'WASM initialization failed');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
        <Navbar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          wasmReady={wasmReady}
          wasmError={wasmError}
        />

        {currentPage === 'landing' && (
          <LandingPage onNavigate={setCurrentPage} wasmReady={wasmReady} />
        )}

        {currentPage === 'visualizer' && (
          <VisualizerPage
            graph={graph}
            onGraphChange={setGraph}
            source={source}
            onSourceChange={setSource}
            destination={destination}
            onDestinationChange={setDestination}
            wasmReady={wasmReady}
          />
        )}

        {currentPage === 'compare' && (
          <ComparePage
            graph={graph}
            source={source}
            destination={destination}
            wasmReady={wasmReady}
          />
        )}

        {currentPage === 'learn' && <LearnPage />}
      </div>
    </ErrorBoundary>
  );
};

export default App;
