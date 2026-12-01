import type { AlgorithmResult, AlgorithmType, GraphData } from '../types/graph';

interface WasmGraphEngineInstance {
  clear(): void;
  setDirected(directed: boolean): void;
  isDirected(): boolean;
  addVertex(id: string): boolean;
  removeVertex(id: string): boolean;
  addEdge(from: string, to: string, weight: number): boolean;
  removeEdge(from: string, to: string): boolean;
  updateEdgeWeight(from: string, to: string, weight: number): boolean;
  vertexCount(): number;
  edgeCount(): number;
  runBFS(source: string, destination: string): string;
  runDijkstra(source: string, destination: string): string;
  runBellmanFord(source: string, destination: string): string;
  delete(): void;
}

interface RouteWiseWasmModule {
  GraphEngine: new () => WasmGraphEngineInstance;
}

let modulePromise: Promise<RouteWiseWasmModule> | null = null;
let loadedModule: RouteWiseWasmModule | null = null;
let initError: string | null = null;

export async function initWasmEngine(): Promise<RouteWiseWasmModule> {
  if (loadedModule) return loadedModule;
  if (modulePromise) return modulePromise;

  modulePromise = (async () => {
    try {
      const wasmModuleUrl = '/wasm/routewise.js';
      const factoryModule = await import(/* @vite-ignore */ wasmModuleUrl);
      const createRouteWiseModule = factoryModule.default;
      if (typeof createRouteWiseModule !== 'function') {
        throw new Error('WASM module factory export not found in /wasm/routewise.js');
      }
      const mod: RouteWiseWasmModule = await createRouteWiseModule({
        locateFile: (path: string) => `/wasm/${path}`,
      });
      loadedModule = mod;
      initError = null;
      return mod;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to initialize WebAssembly engine';
      initError = msg;
      modulePromise = null;
      throw new Error(msg);
    }
  })();

  return modulePromise;
}

export function getWasmStatus(): { ready: boolean; error: string | null } {
  return {
    ready: loadedModule !== null,
    error: initError,
  };
}

export async function executeAlgorithmWithWasm(
  graph: GraphData,
  algorithm: AlgorithmType,
  source: string,
  destination: string
): Promise<AlgorithmResult> {
  const mod = await initWasmEngine();
  const engine = new mod.GraphEngine();

  try {
    engine.clear();
    engine.setDirected(graph.directed);

    for (const node of graph.nodes) {
      engine.addVertex(node.id);
    }
    for (const edge of graph.edges) {
      engine.addEdge(edge.from, edge.to, edge.weight);
    }

    let rawJson: string;
    if (algorithm === 'bfs') {
      rawJson = engine.runBFS(source, destination);
    } else if (algorithm === 'dijkstra') {
      rawJson = engine.runDijkstra(source, destination);
    } else {
      rawJson = engine.runBellmanFord(source, destination);
    }

    const parsed = JSON.parse(rawJson) as Omit<AlgorithmResult, 'engineBackend'>;
    return {
      ...parsed,
      engineBackend: 'cpp-wasm',
    };
  } finally {
    engine.delete();
  }
}
