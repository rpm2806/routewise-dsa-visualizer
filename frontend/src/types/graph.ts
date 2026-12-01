export type AlgorithmType = 'bfs' | 'dijkstra' | 'bellman-ford';

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
}

export interface GraphData {
  directed: boolean;
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface PQEntry {
  id: string;
  distance: number | null;
}

export interface ExecutionEvent {
  step: number;
  type: string;
  currentNode: string;
  activeEdgeFrom: string;
  activeEdgeTo: string;
  visitedNodes: string[];
  distances: Record<string, number | null>;
  parents: Record<string, string>;
  priorityQueue: PQEntry[];
  relaxedEdges: Array<{ from: string; to: string }>;
  description: string;
}

export interface AlgorithmResult {
  success: boolean;
  error: string;
  algorithm: AlgorithmType;
  hasNegativeCycle: boolean;
  reachable: boolean;
  totalCost: number | null;
  path: string[];
  visitedCount: number;
  processedEdges: number;
  relaxationCount: number;
  executionTimeMs: number;
  finalDistances: Record<string, number | null>;
  events: ExecutionEvent[];
  engineBackend: 'cpp-wasm';
}

export interface GraphPreset {
  id: string;
  name: string;
  description: string;
  defaultAlgorithm: AlgorithmType;
  defaultSource: string;
  defaultDestination: string;
  graph: GraphData;
}

export type EditorMode = 'select' | 'add-node' | 'add-edge';

export type PageRoute = 'landing' | 'visualizer' | 'compare' | 'learn';
