import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  GitBranch,
  Layers,
  Play,
  Sliders,
  Zap,
  Github,
  Code2,
  Terminal,
} from 'lucide-react';
import { GraphCanvas } from '../components/GraphCanvas';
import { GRAPH_PRESETS } from '../graph/presets';
import { ALGORITHM_META } from '../algorithms/metadata';
import type { AlgorithmResult, PageRoute } from '../types/graph';
import { executeAlgorithmWithWasm } from '../services/wasmEngine';

interface LandingPageProps {
  onNavigate: (page: PageRoute) => void;
  wasmReady: boolean;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, wasmReady }) => {
  const previewPreset = GRAPH_PRESETS[0];
  const [previewResult, setPreviewResult] = useState<AlgorithmResult | null>(null);
  const [previewStep, setPreviewStep] = useState(0);

  useEffect(() => {
    if (!wasmReady) return;
    let cancelled = false;
    executeAlgorithmWithWasm(
      previewPreset.graph,
      'dijkstra',
      previewPreset.defaultSource,
      previewPreset.defaultDestination
    )
      .then((res) => {
        if (!cancelled && res.success) {
          setPreviewResult(res);
          setPreviewStep(0);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [wasmReady, previewPreset]);

  useEffect(() => {
    if (!previewResult || previewResult.events.length === 0) return;
    const timer = window.setInterval(() => {
      setPreviewStep((prev) =>
        prev + 1 >= previewResult.events.length ? 0 : prev + 1
      );
    }, 950);
    return () => window.clearInterval(timer);
  }, [previewResult]);

  const currentEvent =
    previewResult && previewResult.events.length > 0
      ? previewResult.events[Math.min(previewStep, previewResult.events.length - 1)]
      : null;
  const isComplete =
    previewResult !== null && previewStep >= previewResult.events.length - 1;

  const features = [
    {
      icon: <Cpu className="w-4 h-4 text-indigo-400" />,
      title: 'C++17 + WebAssembly Core',
      desc: 'Graph data structures, std::priority_queue, and relaxation loops execute natively in compiled C++17 via Emscripten.',
    },
    {
      icon: <Play className="w-4 h-4 text-emerald-400" />,
      title: 'Deterministic Step Trace',
      desc: 'Inspect every dequeue, edge examination, relaxation, and priority queue snapshot forward or backward in time.',
    },
    {
      icon: <Sliders className="w-4 h-4 text-amber-400" />,
      title: 'Full Graph Editor',
      desc: 'Create nodes, drag-and-drop layouts, edit edge weights, toggle directedness, or import/export validated JSON.',
    },
    {
      icon: <Zap className="w-4 h-4 text-cyan-400" />,
      title: 'Live Benchmark Comparison',
      desc: 'Execute BFS, Dijkstra, and Bellman-Ford against identical graphs and inspect real C++ execution metrics.',
    },
  ];

  const techStack = [
    'C++17 (STL)',
    'WebAssembly',
    'Emscripten',
    'React 19',
    'TypeScript',
    'Tailwind CSS',
    'Framer Motion',
    'Vitest',
    'Vercel',
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Hero */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-mono">
              <Terminal className="w-3.5 h-3.5" />
              <span>Visualize the algorithms behind every route.</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-50 leading-[1.12]">
              Find the Shortest Path.{' '}
              <span className="text-indigo-400">Understand Every Step.</span>
            </h1>

            <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl">
              RouteWise is an interactive graph algorithm and route optimization workbench powered by a real{' '}
              <span className="text-slate-200 font-medium">C++17 WebAssembly</span> engine. Build weighted networks, step through execution traces, and compare algorithmic tradeoffs in real time.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('visualizer')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors shadow-lg shadow-indigo-950/50"
              >
                <Play className="w-4 h-4" />
                Launch Visualizer
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-sm font-medium border border-slate-700/80 transition-colors"
              >
                <Code2 className="w-4 h-4 text-slate-400" />
                Explore Algorithms
              </button>
            </div>
          </motion.div>

          {/* Interactive Graph Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="lg:col-span-6"
          >
            <div className="rounded-xl border border-slate-800 bg-[#0c121e] overflow-hidden shadow-2xl">
              <div className="px-4 py-2.5 border-b border-slate-800/90 flex items-center justify-between bg-slate-900/60">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Live C++17 WASM Preview — Dijkstra ({previewPreset.defaultSource} → {previewPreset.defaultDestination})
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {previewResult
                    ? `Step ${previewStep + 1}/${previewResult.events.length}`
                    : 'Initializing...'}
                </span>
              </div>
              <div className="h-[340px] sm:h-[380px] relative">
                <GraphCanvas
                  graph={previewPreset.graph}
                  source={previewPreset.defaultSource}
                  destination={previewPreset.defaultDestination}
                  editorMode="select"
                  selectedNodeId={null}
                  selectedEdgeId={null}
                  pendingEdgeFrom={null}
                  currentEvent={currentEvent}
                  finalPath={previewResult?.path ?? []}
                  isCompleteStep={isComplete}
                  onSelectNode={() => {}}
                  onSelectEdge={() => {}}
                  onCanvasAddNode={() => {}}
                  onNodeMove={() => {}}
                  onEdgeClickNode={() => {}}
                  readOnly
                />
              </div>
              <div className="px-4 py-2 border-t border-slate-800/80 bg-slate-950/60 text-xs font-mono text-slate-400 truncate">
                {currentEvent?.description ?? 'Waiting for C++17 WASM execution trace...'}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="border-t border-slate-800/70 bg-[#0b101b]/60 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-slate-100">Engineered for Algorithmic Clarity</h2>
            <p className="text-sm text-slate-400 mt-1">
              Every visual transition corresponds directly to an emitted C++ execution event.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-slate-800/90 bg-[#0e1525] p-5 space-y-2.5 hover:border-slate-700 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center">
                  {f.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-100">{f.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Algorithm Overview */}
      <section className="border-t border-slate-800/70 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl font-semibold text-slate-100">Core Pathfinding Algorithms</h2>
              <p className="text-sm text-slate-400 mt-1">
                Implemented in C++17 using STL containers and adjacency lists.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="text-xs font-medium text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1"
            >
              Compare performance <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {(['bfs', 'dijkstra', 'bellman-ford'] as const).map((id) => {
              const meta = ALGORITHM_META[id];
              return (
                <div
                  key={id}
                  className="rounded-xl border border-slate-800 bg-[#0d1322] p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-100">{meta.name}</h3>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                        {meta.timeComplexity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{meta.summary}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-800/80 space-y-1.5 text-[11px] font-mono text-slate-400">
                    <div>
                      <span className="text-slate-500">Structure:</span>{' '}
                      <span className="text-slate-300">{meta.dataStructure}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Weights:</span>{' '}
                      <span className="text-slate-300">{meta.weightedSupport}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="border-t border-slate-800/70 bg-[#0b101b]/60 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>Production Architecture Stack</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-slate-900 border border-slate-800 text-slate-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <GitBranch className="w-3.5 h-3.5 text-indigo-400" />
            <span>RouteWise — Interactive Pathfinding & Route Optimization Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/rpm2806/routewise-dsa-visualizer"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              <span>GitHub Repository</span>
            </a>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
