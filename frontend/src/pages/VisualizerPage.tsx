import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Trash2,
  Plus,
  Shuffle,
  Download,
  Upload,
  AlertCircle,
  CheckCircle2,
  Info,
  Gauge,
} from 'lucide-react';
import { GraphCanvas } from '../components/GraphCanvas';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ALGORITHM_META } from '../algorithms/metadata';
import {
  GRAPH_PRESETS,
  generateRandomGraph,
  validateGraphJson,
} from '../graph/presets';
import { executeAlgorithmWithWasm } from '../services/wasmEngine';
import type {
  AlgorithmResult,
  AlgorithmType,
  EditorMode,
  GraphData,
} from '../types/graph';

interface VisualizerPageProps {
  graph: GraphData;
  onGraphChange: (graph: GraphData) => void;
  source: string;
  onSourceChange: (id: string) => void;
  destination: string;
  onDestinationChange: (id: string) => void;
  wasmReady: boolean;
}

export const VisualizerPage: React.FC<VisualizerPageProps> = ({
  graph,
  onGraphChange,
  source,
  onSourceChange,
  destination,
  onDestinationChange,
  wasmReady,
}) => {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('dijkstra');
  const [presetId, setPresetId] = useState<string>(GRAPH_PRESETS[0].id);
  const [editorMode, setEditorMode] = useState<EditorMode>('select');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [pendingEdgeFrom, setPendingEdgeFrom] = useState<string | null>(null);
  const [newEdgeTarget, setNewEdgeTarget] = useState<{ from: string; to: string } | null>(null);
  const [edgeWeightInput, setEdgeWeightInput] = useState<string>('4');
  const [editWeightInput, setEditWeightInput] = useState<string>('');

  const [result, setResult] = useState<AlgorithmResult | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(550);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedEdge = useMemo(
    () => graph.edges.find((e) => e.id === selectedEdgeId) ?? null,
    [graph.edges, selectedEdgeId]
  );

  useEffect(() => {
    if (selectedEdge) {
      setEditWeightInput(String(selectedEdge.weight));
    }
  }, [selectedEdge]);

  const resetPlayback = useCallback(() => {
    setIsPlaying(false);
    setResult(null);
    setStepIndex(0);
  }, []);

  const runAlgorithm = useCallback(async (): Promise<AlgorithmResult | null> => {
    setErrorMsg(null);
    if (!wasmReady) {
      setErrorMsg('WebAssembly engine is still initializing. Please wait a moment.');
      return null;
    }
    if (graph.nodes.length === 0) {
      setErrorMsg('Graph is empty. Add nodes or load a preset before running.');
      return null;
    }
    if (!source || !graph.nodes.some((n) => n.id === source)) {
      setErrorMsg('Please select a valid source node.');
      return null;
    }
    if (!destination || !graph.nodes.some((n) => n.id === destination)) {
      setErrorMsg('Please select a valid destination node.');
      return null;
    }
    if (algorithm === 'dijkstra' && graph.edges.some((e) => e.weight <= 0)) {
      const hasNeg = graph.edges.some((e) => e.weight < 0);
      if (hasNeg) {
        setErrorMsg("Dijkstra's algorithm rejects negative edge weights. Switch to Bellman-Ford or update edge weights.");
        return null;
      }
    }

    setIsRunning(true);
    try {
      const res = await executeAlgorithmWithWasm(graph, algorithm, source, destination);
      if (!res.success) {
        setErrorMsg(res.error || 'Algorithm execution failed.');
        setResult(res);
        setStepIndex(res.events.length > 0 ? res.events.length - 1 : 0);
        setIsPlaying(false);
        return res;
      }
      setResult(res);
      setStepIndex(0);
      return res;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'WASM execution error');
      return null;
    } finally {
      setIsRunning(false);
    }
  }, [wasmReady, graph, source, destination, algorithm]);

  const handlePlayPause = useCallback(async () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (!result || result.events.length === 0) {
      const res = await runAlgorithm();
      if (res && res.success && res.events.length > 0) {
        setIsPlaying(true);
      }
      return;
    }
    if (stepIndex >= result.events.length - 1) {
      setStepIndex(0);
    }
    setIsPlaying(true);
  }, [isPlaying, result, runAlgorithm, stepIndex]);

  const handleStepForward = useCallback(async () => {
    setIsPlaying(false);
    if (!result) {
      const res = await runAlgorithm();
      if (res && res.events.length > 1) {
        setStepIndex(1);
      }
      return;
    }
    setStepIndex((prev) => Math.min(result.events.length - 1, prev + 1));
  }, [result, runAlgorithm]);

  const handleStepBackward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  // Playback interval
  useEffect(() => {
    if (!isPlaying || !result || result.events.length === 0) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= result.events.length) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, result, speedMs]);

  const deleteSelected = useCallback(() => {
    if (selectedNodeId) {
      const nextNodes = graph.nodes.filter((n) => n.id !== selectedNodeId);
      const nextEdges = graph.edges.filter(
        (e) => e.from !== selectedNodeId && e.to !== selectedNodeId
      );
      onGraphChange({ ...graph, nodes: nextNodes, edges: nextEdges });
      if (source === selectedNodeId) onSourceChange(nextNodes[0]?.id ?? '');
      if (destination === selectedNodeId) onDestinationChange(nextNodes[1]?.id ?? nextNodes[0]?.id ?? '');
      setSelectedNodeId(null);
      resetPlayback();
      return;
    }
    if (selectedEdgeId) {
      onGraphChange({
        ...graph,
        edges: graph.edges.filter((e) => e.id !== selectedEdgeId),
      });
      setSelectedEdgeId(null);
      resetPlayback();
    }
  }, [
    selectedNodeId,
    selectedEdgeId,
    graph,
    onGraphChange,
    source,
    destination,
    onSourceChange,
    onDestinationChange,
    resetPlayback,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        void handlePlayPause();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        void handleStepForward();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStepBackward();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetPlayback();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId || selectedEdgeId) {
          e.preventDefault();
          deleteSelected();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handlePlayPause,
    handleStepForward,
    handleStepBackward,
    resetPlayback,
    deleteSelected,
    selectedNodeId,
    selectedEdgeId,
  ]);

  const handlePresetChange = (id: string) => {
    const preset = GRAPH_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    setPresetId(id);
    onGraphChange(structuredClone(preset.graph));
    onSourceChange(preset.defaultSource);
    onDestinationChange(preset.defaultDestination);
    setAlgorithm(preset.defaultAlgorithm);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setPendingEdgeFrom(null);
    setErrorMsg(null);
    resetPlayback();
  };

  const handleCanvasAddNode = (x: number, y: number) => {
    let idx = graph.nodes.length + 1;
    while (graph.nodes.some((n) => n.id === `N${idx}`)) idx++;
    const id = `N${idx}`;
    const nextNodes = [...graph.nodes, { id, label: id, x, y }];
    onGraphChange({ ...graph, nodes: nextNodes });
    if (!source) onSourceChange(id);
    else if (!destination) onDestinationChange(id);
    resetPlayback();
  };

  const handleQuickAddNode = () => {
    const x = Math.round(220 + Math.random() * 440);
    const y = Math.round(120 + Math.random() * 280);
    handleCanvasAddNode(x, y);
  };

  const handleNodeMove = (id: string, x: number, y: number) => {
    onGraphChange({
      ...graph,
      nodes: graph.nodes.map((n) => (n.id === id ? { ...n, x, y } : n)),
    });
  };

  const handleEdgeClickNode = (nodeId: string) => {
    setErrorMsg(null);
    if (!pendingEdgeFrom) {
      setPendingEdgeFrom(nodeId);
      return;
    }
    if (pendingEdgeFrom === nodeId) {
      setPendingEdgeFrom(null);
      return;
    }
    const exists = graph.edges.some(
      (e) =>
        (e.from === pendingEdgeFrom && e.to === nodeId) ||
        (!graph.directed && e.from === nodeId && e.to === pendingEdgeFrom)
    );
    if (exists) {
      setErrorMsg(`Edge between ${pendingEdgeFrom} and ${nodeId} already exists.`);
      setPendingEdgeFrom(null);
      return;
    }
    setNewEdgeTarget({ from: pendingEdgeFrom, to: nodeId });
    setEdgeWeightInput('4');
    setPendingEdgeFrom(null);
  };

  const confirmNewEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEdgeTarget) return;
    const weight = Number(edgeWeightInput);
    if (!Number.isFinite(weight)) {
      setErrorMsg('Edge weight must be a valid finite number.');
      return;
    }
    if (algorithm === 'dijkstra' && weight <= 0) {
      setErrorMsg("Dijkstra requires positive edge weights (or switch to Bellman-Ford for negative/zero weights).");
      return;
    }
    onGraphChange({
      ...graph,
      edges: [
        ...graph.edges,
        {
          id: `e_${Date.now()}`,
          from: newEdgeTarget.from,
          to: newEdgeTarget.to,
          weight,
        },
      ],
    });
    setNewEdgeTarget(null);
    resetPlayback();
  };

  const handleUpdateSelectedEdgeWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEdge) return;
    const weight = Number(editWeightInput);
    if (!Number.isFinite(weight)) {
      setErrorMsg('Edge weight must be a valid finite number.');
      return;
    }
    onGraphChange({
      ...graph,
      edges: graph.edges.map((ed) =>
        ed.id === selectedEdge.id ? { ...ed, weight } : ed
      ),
    });
    setErrorMsg(null);
    resetPlayback();
  };

  const handleRandomGraph = () => {
    const g = generateRandomGraph(7, 0.42, graph.directed, algorithm === 'bellman-ford');
    onGraphChange(g);
    onSourceChange(g.nodes[0]?.id ?? '');
    onDestinationChange(g.nodes[g.nodes.length - 1]?.id ?? '');
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setErrorMsg(null);
    resetPlayback();
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(graph, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `routewise-graph-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validated = validateGraphJson(parsed);
        if (!validated.valid) {
          setErrorMsg(`Invalid JSON: ${validated.error}`);
          return;
        }
        onGraphChange(validated.graph);
        onSourceChange(validated.graph.nodes[0]?.id ?? '');
        onDestinationChange(
          validated.graph.nodes[validated.graph.nodes.length - 1]?.id ?? ''
        );
        setErrorMsg(null);
        resetPlayback();
      } catch {
        setErrorMsg('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const currentEvent =
    result && result.events.length > 0
      ? result.events[Math.min(stepIndex, result.events.length - 1)]
      : null;
  const isCompleteStep =
    result !== null && result.events.length > 0 && stepIndex >= result.events.length - 1;
  const algoMeta = ALGORITHM_META[algorithm];

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col overflow-hidden">
      {/* Main 3-column workbench */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Sidebar: Controls */}
        <aside className="lg:col-span-3 xl:col-span-2 border-b lg:border-b-0 lg:border-r border-slate-800/80 bg-[#0b101b] p-3.5 overflow-y-auto space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="preset-select" className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Graph Preset
            </label>
            <select
              id="preset-select"
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {GRAPH_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="algo-select" className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Algorithm
            </label>
            <select
              id="algo-select"
              value={algorithm}
              onChange={(e) => {
                setAlgorithm(e.target.value as AlgorithmType);
                setErrorMsg(null);
                resetPlayback();
              }}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="dijkstra">Dijkstra (Weighted)</option>
              <option value="bfs">BFS (Unweighted Hops)</option>
              <option value="bellman-ford">Bellman-Ford (Neg. Weights)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label htmlFor="source-select" className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                Source
              </label>
              <select
                id="source-select"
                value={source}
                onChange={(e) => {
                  onSourceChange(e.target.value);
                  resetPlayback();
                }}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              >
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label htmlFor="dest-select" className="text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                Target
              </label>
              <select
                id="dest-select"
                value={destination}
                onChange={(e) => {
                  onDestinationChange(e.target.value);
                  resetPlayback();
                }}
                className="w-full rounded-lg bg-slate-900 border border-slate-800 px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
              >
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Directed toggle */}
          <div className="flex items-center justify-between rounded-lg bg-slate-900/70 border border-slate-800 px-3 py-2">
            <span className="text-xs text-slate-300">Directed Graph</span>
            <button
              type="button"
              role="switch"
              aria-checked={graph.directed}
              onClick={() => {
                onGraphChange({ ...graph, directed: !graph.directed });
                resetPlayback();
              }}
              className={`w-9 h-5 rounded-full transition-colors p-0.5 ${
                graph.directed ? 'bg-indigo-600' : 'bg-slate-700'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  graph.directed ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Graph Editor Actions */}
          <div className="space-y-2 pt-1 border-t border-slate-800/80">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Graph Actions
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleQuickAddNode}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-400" />
                Add Node
              </button>
              <button
                type="button"
                disabled={!selectedNodeId && !selectedEdgeId}
                onClick={deleteSelected}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none border border-slate-800 text-xs text-rose-300 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
              <button
                type="button"
                onClick={handleRandomGraph}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
                Random
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/50 border border-slate-800 text-xs text-slate-300 hover:text-rose-300 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImportJson}
              />
            </div>
          </div>

          {/* Selected Edge Weight Editor */}
          {selectedEdge && (
            <form
              onSubmit={handleUpdateSelectedEdgeWeight}
              className="rounded-lg border border-sky-500/30 bg-sky-950/20 p-2.5 space-y-2"
            >
              <div className="text-[11px] font-mono text-sky-300">
                Edge {selectedEdge.from} → {selectedEdge.to}
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="any"
                  value={editWeightInput}
                  onChange={(e) => setEditWeightInput(e.target.value)}
                  className="w-full rounded bg-slate-950 border border-slate-700 px-2 py-1 text-xs font-mono text-slate-100"
                  aria-label="Edit edge weight"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          {/* Run Button */}
          <button
            type="button"
            disabled={isRunning}
            onClick={() => void runAlgorithm()}
            className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-md"
          >
            <Play className="w-3.5 h-3.5" />
            {isRunning ? 'Executing C++...' : 'Run Algorithm'}
          </button>
        </aside>

        {/* Center Canvas */}
        <main className="lg:col-span-6 xl:col-span-7 relative min-h-[380px]">
          {errorMsg && (
            <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 max-w-md w-[90%] rounded-lg border border-rose-500/40 bg-rose-950/90 backdrop-blur px-3.5 py-2.5 flex items-start gap-2.5 shadow-xl">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-xs text-rose-200 flex-1">{errorMsg}</p>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="text-xs text-rose-300 hover:text-white"
              >
                Dismiss
              </button>
            </div>
          )}

          {pendingEdgeFrom && (
            <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 rounded-lg border border-indigo-500/40 bg-indigo-950/90 backdrop-blur px-3 py-1.5 text-xs text-indigo-200">
              Select target node to connect from <span className="font-mono font-semibold">{pendingEdgeFrom}</span>
            </div>
          )}

          {newEdgeTarget && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
              <form
                onSubmit={confirmNewEdge}
                className="w-full max-w-xs rounded-xl border border-slate-800 bg-[#0f1623] p-4 space-y-3 shadow-2xl"
              >
                <div className="text-xs font-semibold text-slate-100">
                  Edge Weight ({newEdgeTarget.from} → {newEdgeTarget.to})
                </div>
                <input
                  type="number"
                  step="any"
                  autoFocus
                  value={edgeWeightInput}
                  onChange={(e) => setEdgeWeightInput(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setNewEdgeTarget(null)}
                    className="px-3 py-1.5 rounded-lg text-xs text-slate-300 bg-slate-800 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg text-xs text-white bg-indigo-600 hover:bg-indigo-500 font-medium"
                  >
                    Add Edge
                  </button>
                </div>
              </form>
            </div>
          )}

          <GraphCanvas
            graph={graph}
            source={source}
            destination={destination}
            editorMode={editorMode}
            onEditorModeChange={(m) => {
              setEditorMode(m);
              setPendingEdgeFrom(null);
            }}
            selectedNodeId={selectedNodeId}
            selectedEdgeId={selectedEdgeId}
            pendingEdgeFrom={pendingEdgeFrom}
            currentEvent={currentEvent}
            finalPath={result?.path ?? []}
            isCompleteStep={isCompleteStep}
            onSelectNode={(id) => {
              setSelectedNodeId(id);
              if (id) setSelectedEdgeId(null);
            }}
            onSelectEdge={(id) => {
              setSelectedEdgeId(id);
              if (id) setSelectedNodeId(null);
            }}
            onCanvasAddNode={handleCanvasAddNode}
            onNodeMove={handleNodeMove}
            onEdgeClickNode={handleEdgeClickNode}
          />
        </main>

        {/* Right Sidebar: Execution Telemetry */}
        <aside className="lg:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-800/80 bg-[#0b101b] p-3.5 overflow-y-auto space-y-4">
          {/* Algorithm Metadata */}
          <div className="rounded-lg border border-slate-800/90 bg-slate-900/50 p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-100">{algoMeta.shortName}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                {algoMeta.timeComplexity}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">{algoMeta.summary}</p>
          </div>

          {/* Current Execution Event */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Execution Step</span>
              {result && result.events.length > 0 && (
                <span className="font-mono text-indigo-300">
                  {stepIndex + 1} / {result.events.length}
                </span>
              )}
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-xs font-mono text-slate-300 min-h-[54px]">
              {currentEvent ? (
                currentEvent.description
              ) : (
                <span className="text-slate-500">
                  Press Play or Run Algorithm to generate a C++17 execution trace.
                </span>
              )}
            </div>
          </div>

          {/* Final Path & Cost */}
          {result && (
            <div
              className={`rounded-lg border p-3 space-y-1.5 ${
                result.hasNegativeCycle
                  ? 'border-rose-500/40 bg-rose-950/20'
                  : result.reachable
                  ? 'border-emerald-500/30 bg-emerald-950/20'
                  : 'border-amber-500/30 bg-amber-950/20'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                {result.hasNegativeCycle ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-rose-300">Negative Cycle Detected</span>
                  </>
                ) : result.reachable ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-300">
                      {algorithm === 'bfs' ? 'Shortest Hop Path' : 'Optimal Shortest Path'}
                    </span>
                  </>
                ) : (
                  <>
                    <Info className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-amber-300">Destination Unreachable</span>
                  </>
                )}
              </div>
              {result.reachable && (
                <>
                  <div className="text-xs font-mono text-slate-200 break-words">
                    {result.path.join(' → ')}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pt-1">
                    <span>
                      Total Cost:{' '}
                      <strong className="text-emerald-300">
                        {result.totalCost}
                        {algorithm === 'bfs' ? ' hops' : ''}
                      </strong>
                    </span>
                    <span>{result.executionTimeMs.toFixed(3)} ms</span>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Visited Nodes */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Visited Nodes ({currentEvent?.visitedNodes.length ?? 0})
            </div>
            <div className="flex flex-wrap gap-1">
              {currentEvent && currentEvent.visitedNodes.length > 0 ? (
                currentEvent.visitedNodes.map((id) => (
                  <span
                    key={id}
                    className="px-2 py-0.5 rounded bg-indigo-500/15 border border-indigo-500/30 text-[11px] font-mono text-indigo-200"
                  >
                    {id}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">—</span>
              )}
            </div>
          </div>

          {/* Priority Queue / Queue */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {algorithm === 'bfs' ? 'FIFO Queue' : 'Priority Queue (Min-Heap)'}
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-2 max-h-28 overflow-y-auto">
              {currentEvent && currentEvent.priorityQueue.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {currentEvent.priorityQueue.map((item, idx) => (
                    <span
                      key={`${item.id}-${idx}`}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-mono text-slate-200"
                    >
                      {item.id}:{item.distance ?? '∞'}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-slate-500 font-mono">Empty</span>
              )}
            </div>
          </div>

          {/* Shortest Distances Table */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current Distances
            </div>
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 divide-y divide-slate-800/70 max-h-44 overflow-y-auto">
              {graph.nodes.map((n) => {
                const d = currentEvent?.distances?.[n.id];
                return (
                  <div
                    key={n.id}
                    className="px-2.5 py-1.5 flex items-center justify-between text-xs font-mono"
                  >
                    <span className="text-slate-300">{n.label}</span>
                    <span className={d === null || d === undefined ? 'text-slate-500' : 'text-cyan-300'}>
                      {d === null || d === undefined ? '∞' : d}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Playback Bar */}
      <footer className="h-14 border-t border-slate-800/80 bg-[#0b101b] px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={resetPlayback}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition-colors"
            aria-label="Reset playback (R)"
            title="Reset (R)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleStepBackward}
            disabled={!result || stepIndex <= 0}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-slate-300 transition-colors"
            aria-label="Step backward (Left Arrow)"
            title="Step Backward (←)"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => void handlePlayPause()}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
            aria-label="Play or Pause (Space)"
            title="Play / Pause (Space)"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleStepForward()}
            disabled={Boolean(result && stepIndex >= result.events.length - 1)}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-800 text-slate-300 transition-colors"
            aria-label="Step forward (Right Arrow)"
            title="Step Forward (→)"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-slate-500">
          <span>Space: Play/Pause</span>
          <span>•</span>
          <span>←/→: Step</span>
          <span>•</span>
          <span>R: Reset</span>
          <span>•</span>
          <span>Del: Remove</span>
        </div>

        <div className="flex items-center gap-2.5">
          <Gauge className="w-4 h-4 text-slate-400" />
          <label htmlFor="speed-slider" className="text-xs text-slate-400 hidden sm:inline">
            Speed
          </label>
          <input
            id="speed-slider"
            type="range"
            min={100}
            max={1200}
            step={50}
            value={1300 - speedMs}
            onChange={(e) => setSpeedMs(1300 - Number(e.target.value))}
            className="w-24 sm:w-32 accent-indigo-500"
            aria-label="Animation speed"
          />
        </div>
      </footer>

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear Entire Graph?"
        message="This removes all vertices and edges from the current workspace. You can reload a preset at any time."
        confirmLabel="Clear Graph"
        onConfirm={() => {
          onGraphChange({ directed: graph.directed, nodes: [], edges: [] });
          onSourceChange('');
          onDestinationChange('');
          setSelectedNodeId(null);
          setSelectedEdgeId(null);
          setShowClearConfirm(false);
          resetPlayback();
        }}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  );
};
