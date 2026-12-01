import React, { useState } from 'react';
import { BarChart3, Play, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { ALGORITHM_META } from '../algorithms/metadata';
import { executeAlgorithmWithWasm } from '../services/wasmEngine';
import type { AlgorithmResult, AlgorithmType, GraphData } from '../types/graph';

interface ComparePageProps {
  graph: GraphData;
  source: string;
  destination: string;
  wasmReady: boolean;
}

export const ComparePage: React.FC<ComparePageProps> = ({
  graph,
  source,
  destination,
  wasmReady,
}) => {
  const [results, setResults] = useState<Partial<Record<AlgorithmType, AlgorithmResult>>>({});
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runComparison = async () => {
    setError(null);
    if (!wasmReady) {
      setError('WebAssembly engine is not ready yet.');
      return;
    }
    if (graph.nodes.length === 0 || !source || !destination) {
      setError('Configure a non-empty graph with valid source and destination in the Visualizer first.');
      return;
    }

    setRunning(true);
    try {
      const algos: AlgorithmType[] = ['bfs', 'dijkstra', 'bellman-ford'];
      const next: Partial<Record<AlgorithmType, AlgorithmResult>> = {};
      for (const algo of algos) {
        next[algo] = await executeAlgorithmWithWasm(graph, algo, source, destination);
      }
      setResults(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run comparison');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs font-mono mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>C++17 WASM Benchmark</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
            Algorithm Performance Comparison
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Execute BFS, Dijkstra, and Bellman-Ford against the active graph ({graph.nodes.length} vertices, {graph.edges.length} edges, {source || '?'} → {destination || '?'}).
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={() => void runComparison()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition-colors shrink-0"
        >
          <Play className="w-4 h-4" />
          {running ? 'Running C++ Engine...' : 'Run All Algorithms'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3.5 flex items-center gap-2.5 text-xs text-rose-200">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Important Conceptual Notes */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-100">Weighted vs. Unweighted Semantics:</strong>{' '}
            BFS ignores edge weights and minimizes <em>hop count</em> (ideal for unweighted graphs). Dijkstra minimizes total weight for non-negative graphs, while Bellman-Ford handles negative edge weights and detects reachable negative cycles.
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 leading-relaxed">
            <strong className="text-slate-100">Measured Timing vs. Big-O:</strong>{' '}
            Timings below are measured directly in C++ via <code className="text-indigo-300">std::chrono::high_resolution_clock</code>. On small graphs, sub-millisecond timings are noisy due to cache and trace-allocation overhead; theoretical complexity governs large-scale growth.
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1322] overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-900/50">
              <th className="py-3 px-4">Algorithm</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">C++ Time (ms)</th>
              <th className="py-3 px-4">Visited</th>
              <th className="py-3 px-4">Processed Edges</th>
              <th className="py-3 px-4">Relaxations</th>
              <th className="py-3 px-4">Shortest Cost</th>
              <th className="py-3 px-4">Reconstructed Path</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-xs">
            {(['bfs', 'dijkstra', 'bellman-ford'] as AlgorithmType[]).map((algo) => {
              const meta = ALGORITHM_META[algo];
              const res = results[algo];
              return (
                <tr key={algo} className="hover:bg-slate-900/30">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-100">{meta.shortName}</div>
                    <div className="text-[11px] font-mono text-slate-500">{meta.timeComplexity}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    {!res ? (
                      <span className="text-slate-500 font-mono">Pending</span>
                    ) : res.success ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300 font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        OK
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-300 font-mono" title={res.error}>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Rejected
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-cyan-300">
                    {res ? res.executionTimeMs.toFixed(4) : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-200">
                    {res ? res.visitedCount : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-200">
                    {res ? res.processedEdges : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-200">
                    {res ? res.relaxationCount : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-emerald-300">
                    {res
                      ? res.success
                        ? res.reachable
                          ? `${res.totalCost}${algo === 'bfs' ? ' hops' : ''}`
                          : 'Unreachable'
                        : 'N/A'
                      : '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-300 max-w-xs truncate">
                    {res
                      ? res.success
                        ? res.reachable
                          ? res.path.join(' → ')
                          : 'No path'
                        : res.error
                      : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
