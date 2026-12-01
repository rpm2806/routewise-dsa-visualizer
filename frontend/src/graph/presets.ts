import type { GraphData, GraphEdge, GraphNode, GraphPreset } from '../types/graph';

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: 'small-city',
    name: 'Small City Network',
    description: 'Illustrative urban road network with weighted travel times between intersections.',
    defaultAlgorithm: 'dijkstra',
    defaultSource: 'Hub',
    defaultDestination: 'Port',
    graph: {
      directed: false,
      nodes: [
        { id: 'Hub', label: 'Hub', x: 140, y: 260 },
        { id: 'North', label: 'North', x: 310, y: 120 },
        { id: 'Mid', label: 'Mid', x: 340, y: 270 },
        { id: 'South', label: 'South', x: 310, y: 410 },
        { id: 'East', label: 'East', x: 540, y: 170 },
        { id: 'Tech', label: 'Tech', x: 540, y: 360 },
        { id: 'Port', label: 'Port', x: 740, y: 260 },
      ],
      edges: [
        { id: 'e1', from: 'Hub', to: 'North', weight: 4 },
        { id: 'e2', from: 'Hub', to: 'Mid', weight: 2 },
        { id: 'e3', from: 'Hub', to: 'South', weight: 7 },
        { id: 'e4', from: 'North', to: 'East', weight: 5 },
        { id: 'e5', from: 'Mid', to: 'North', weight: 1 },
        { id: 'e6', from: 'Mid', to: 'Tech', weight: 6 },
        { id: 'e7', from: 'South', to: 'Tech', weight: 3 },
        { id: 'e8', from: 'East', to: 'Port', weight: 4 },
        { id: 'e9', from: 'Tech', to: 'Port', weight: 2 },
        { id: 'e10', from: 'East', to: 'Tech', weight: 3 },
      ],
    },
  },
  {
    id: 'complex-transit',
    name: 'Complex Transportation Network',
    description: 'Multi-corridor directed transit network with expressways and local routes.',
    defaultAlgorithm: 'dijkstra',
    defaultSource: 'S',
    defaultDestination: 'T',
    graph: {
      directed: true,
      nodes: [
        { id: 'S', label: 'S', x: 110, y: 260 },
        { id: 'A', label: 'A', x: 250, y: 120 },
        { id: 'B', label: 'B', x: 250, y: 260 },
        { id: 'C', label: 'C', x: 250, y: 400 },
        { id: 'D', label: 'D', x: 430, y: 110 },
        { id: 'E', label: 'E', x: 430, y: 260 },
        { id: 'F', label: 'F', x: 430, y: 410 },
        { id: 'G', label: 'G', x: 610, y: 180 },
        { id: 'H', label: 'H', x: 610, y: 340 },
        { id: 'T', label: 'T', x: 770, y: 260 },
      ],
      edges: [
        { id: 'ct1', from: 'S', to: 'A', weight: 6 },
        { id: 'ct2', from: 'S', to: 'B', weight: 2 },
        { id: 'ct3', from: 'S', to: 'C', weight: 5 },
        { id: 'ct4', from: 'A', to: 'D', weight: 4 },
        { id: 'ct5', from: 'B', to: 'A', weight: 3 },
        { id: 'ct6', from: 'B', to: 'E', weight: 5 },
        { id: 'ct7', from: 'B', to: 'C', weight: 2 },
        { id: 'ct8', from: 'C', to: 'F', weight: 4 },
        { id: 'ct9', from: 'D', to: 'G', weight: 3 },
        { id: 'ct10', from: 'E', to: 'D', weight: 2 },
        { id: 'ct11', from: 'E', to: 'G', weight: 4 },
        { id: 'ct12', from: 'E', to: 'H', weight: 3 },
        { id: 'ct13', from: 'F', to: 'H', weight: 2 },
        { id: 'ct14', from: 'G', to: 'T', weight: 5 },
        { id: 'ct15', from: 'H', to: 'T', weight: 3 },
      ],
    },
  },
  {
    id: 'sparse',
    name: 'Sparse Graph',
    description: 'Low-degree tree-like topology ideal for observing O(V + E) BFS hop traversal.',
    defaultAlgorithm: 'bfs',
    defaultSource: 'N1',
    defaultDestination: 'N8',
    graph: {
      directed: false,
      nodes: [
        { id: 'N1', label: 'N1', x: 140, y: 260 },
        { id: 'N2', label: 'N2', x: 280, y: 150 },
        { id: 'N3', label: 'N3', x: 280, y: 370 },
        { id: 'N4', label: 'N4', x: 440, y: 100 },
        { id: 'N5', label: 'N5', x: 440, y: 220 },
        { id: 'N6', label: 'N6', x: 440, y: 370 },
        { id: 'N7', label: 'N7', x: 620, y: 150 },
        { id: 'N8', label: 'N8', x: 740, y: 290 },
      ],
      edges: [
        { id: 'sp1', from: 'N1', to: 'N2', weight: 1 },
        { id: 'sp2', from: 'N1', to: 'N3', weight: 1 },
        { id: 'sp3', from: 'N2', to: 'N4', weight: 1 },
        { id: 'sp4', from: 'N2', to: 'N5', weight: 1 },
        { id: 'sp5', from: 'N3', to: 'N6', weight: 1 },
        { id: 'sp6', from: 'N5', to: 'N7', weight: 1 },
        { id: 'sp7', from: 'N6', to: 'N8', weight: 1 },
        { id: 'sp8', from: 'N7', to: 'N8', weight: 1 },
      ],
    },
  },
  {
    id: 'dense',
    name: 'Dense Graph',
    description: 'Highly connected 6-node mesh demonstrating priority queue updates across many edges.',
    defaultAlgorithm: 'dijkstra',
    defaultSource: 'V0',
    defaultDestination: 'V5',
    graph: {
      directed: false,
      nodes: [
        { id: 'V0', label: 'V0', x: 220, y: 140 },
        { id: 'V1', label: 'V1', x: 440, y: 90 },
        { id: 'V2', label: 'V2', x: 660, y: 140 },
        { id: 'V3', label: 'V3', x: 660, y: 360 },
        { id: 'V4', label: 'V4', x: 440, y: 410 },
        { id: 'V5', label: 'V5', x: 220, y: 360 },
      ],
      edges: [
        { id: 'dn1', from: 'V0', to: 'V1', weight: 7 },
        { id: 'dn2', from: 'V0', to: 'V2', weight: 14 },
        { id: 'dn3', from: 'V0', to: 'V4', weight: 9 },
        { id: 'dn4', from: 'V0', to: 'V5', weight: 22 },
        { id: 'dn5', from: 'V1', to: 'V2', weight: 4 },
        { id: 'dn6', from: 'V1', to: 'V3', weight: 11 },
        { id: 'dn7', from: 'V1', to: 'V4', weight: 6 },
        { id: 'dn8', from: 'V2', to: 'V3', weight: 3 },
        { id: 'dn9', from: 'V2', to: 'V5', weight: 15 },
        { id: 'dn10', from: 'V3', to: 'V4', weight: 5 },
        { id: 'dn11', from: 'V3', to: 'V5', weight: 4 },
        { id: 'dn12', from: 'V4', to: 'V5', weight: 8 },
      ],
    },
  },
  {
    id: 'disconnected',
    name: 'Disconnected Graph',
    description: 'Two isolated components showing how algorithms handle unreachable destinations.',
    defaultAlgorithm: 'bfs',
    defaultSource: 'A1',
    defaultDestination: 'B2',
    graph: {
      directed: false,
      nodes: [
        { id: 'A1', label: 'A1', x: 180, y: 180 },
        { id: 'A2', label: 'A2', x: 320, y: 120 },
        { id: 'A3', label: 'A3', x: 320, y: 280 },
        { id: 'B1', label: 'B1', x: 580, y: 150 },
        { id: 'B2', label: 'B2', x: 700, y: 270 },
        { id: 'B3', label: 'B3', x: 560, y: 330 },
      ],
      edges: [
        { id: 'dc1', from: 'A1', to: 'A2', weight: 3 },
        { id: 'dc2', from: 'A1', to: 'A3', weight: 5 },
        { id: 'dc3', from: 'A2', to: 'A3', weight: 2 },
        { id: 'dc4', from: 'B1', to: 'B2', weight: 4 },
        { id: 'dc5', from: 'B2', to: 'B3', weight: 6 },
      ],
    },
  },
  {
    id: 'negative-weights',
    name: 'Graph With Negative Weights',
    description: 'Directed graph with negative-cost incentives where Dijkstra fails and Bellman-Ford succeeds.',
    defaultAlgorithm: 'bellman-ford',
    defaultSource: 'S',
    defaultDestination: 'T',
    graph: {
      directed: true,
      nodes: [
        { id: 'S', label: 'S', x: 150, y: 250 },
        { id: 'A', label: 'A', x: 340, y: 130 },
        { id: 'B', label: 'B', x: 340, y: 370 },
        { id: 'C', label: 'C', x: 540, y: 130 },
        { id: 'D', label: 'D', x: 540, y: 370 },
        { id: 'T', label: 'T', x: 720, y: 250 },
      ],
      edges: [
        { id: 'nw1', from: 'S', to: 'A', weight: 6 },
        { id: 'nw2', from: 'S', to: 'B', weight: 5 },
        { id: 'nw3', from: 'A', to: 'C', weight: 2 },
        { id: 'nw4', from: 'B', to: 'A', weight: -3 },
        { id: 'nw5', from: 'C', to: 'D', weight: -2 },
        { id: 'nw6', from: 'B', to: 'D', weight: 4 },
        { id: 'nw7', from: 'C', to: 'T', weight: 5 },
        { id: 'nw8', from: 'D', to: 'T', weight: 2 },
      ],
    },
  },
  {
    id: 'multiple-shortest',
    name: 'Graph With Multiple Shortest Paths',
    description: 'Symmetric diamond network with two distinct routes of equal optimal cost (cost = 8).',
    defaultAlgorithm: 'dijkstra',
    defaultSource: 'S',
    defaultDestination: 'T',
    graph: {
      directed: false,
      nodes: [
        { id: 'S', label: 'S', x: 170, y: 260 },
        { id: 'U', label: 'U', x: 430, y: 130 },
        { id: 'L', label: 'L', x: 430, y: 390 },
        { id: 'M', label: 'M', x: 430, y: 260 },
        { id: 'T', label: 'T', x: 690, y: 260 },
      ],
      edges: [
        { id: 'mp1', from: 'S', to: 'U', weight: 3 },
        { id: 'mp2', from: 'U', to: 'T', weight: 5 },
        { id: 'mp3', from: 'S', to: 'L', weight: 4 },
        { id: 'mp4', from: 'L', to: 'T', weight: 4 },
        { id: 'mp5', from: 'S', to: 'M', weight: 6 },
        { id: 'mp6', from: 'M', to: 'T', weight: 6 },
      ],
    },
  },
];

export function generateRandomGraph(
  nodeCount = 7,
  edgeProbability = 0.4,
  directed = false,
  allowNegative = false
): GraphData {
  const nodes: GraphNode[] = [];
  const cx = 440;
  const cy = 260;
  const radius = 175;

  for (let i = 0; i < nodeCount; i++) {
    const angle = (2 * Math.PI * i) / nodeCount - Math.PI / 2;
    const jitterX = (Math.random() - 0.5) * 32;
    const jitterY = (Math.random() - 0.5) * 32;
    const id = `N${i + 1}`;
    nodes.push({
      id,
      label: id,
      x: Math.round(cx + radius * Math.cos(angle) + jitterX),
      y: Math.round(cy + radius * Math.sin(angle) + jitterY),
    });
  }

  const edges: GraphEdge[] = [];
  let edgeIdx = 1;
  for (let i = 0; i < nodeCount; i++) {
    for (let j = directed ? 0 : i + 1; j < nodeCount; j++) {
      if (i === j) continue;
      if (Math.random() <= edgeProbability) {
        const weight = allowNegative
          ? Math.floor(Math.random() * 14) - 3
          : Math.floor(Math.random() * 15) + 1;
        edges.push({
          id: `re_${edgeIdx++}`,
          from: nodes[i].id,
          to: nodes[j].id,
          weight: weight === 0 ? 1 : weight,
        });
      }
    }
  }

  return { directed, nodes, edges };
}

export function validateGraphJson(raw: unknown): { valid: true; graph: GraphData } | { valid: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { valid: false, error: 'JSON root must be an object.' };
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.directed !== 'boolean') {
    return { valid: false, error: 'Missing boolean "directed" property.' };
  }
  if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) {
    return { valid: false, error: '"nodes" and "edges" must be arrays.' };
  }

  const seenIds = new Set<string>();
  const nodes: GraphNode[] = [];

  for (const item of obj.nodes) {
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'Each node must be an object.' };
    }
    const n = item as Record<string, unknown>;
    if (typeof n.id !== 'string' || !n.id.trim()) {
      return { valid: false, error: 'Every node must have a non-empty string "id".' };
    }
    if (seenIds.has(n.id)) {
      return { valid: false, error: `Duplicate node ID "${n.id}" found.` };
    }
    if (typeof n.x !== 'number' || typeof n.y !== 'number' || !Number.isFinite(n.x) || !Number.isFinite(n.y)) {
      return { valid: false, error: `Node "${n.id}" must have finite numeric x and y coordinates.` };
    }
    seenIds.add(n.id);
    nodes.push({
      id: n.id,
      label: typeof n.label === 'string' && n.label.trim() ? n.label : n.id,
      x: n.x,
      y: n.y,
    });
  }

  const edges: GraphEdge[] = [];
  for (let i = 0; i < obj.edges.length; i++) {
    const item = obj.edges[i];
    if (!item || typeof item !== 'object') {
      return { valid: false, error: 'Each edge must be an object.' };
    }
    const e = item as Record<string, unknown>;
    if (typeof e.from !== 'string' || typeof e.to !== 'string') {
      return { valid: false, error: `Edge at index ${i} must have string "from" and "to".` };
    }
    if (!seenIds.has(e.from) || !seenIds.has(e.to)) {
      return { valid: false, error: `Edge "${e.from} -> ${e.to}" references an unknown node.` };
    }
    if (typeof e.weight !== 'number' || !Number.isFinite(e.weight)) {
      return { valid: false, error: `Edge "${e.from} -> ${e.to}" must have a finite numeric weight.` };
    }
    edges.push({
      id: typeof e.id === 'string' && e.id ? e.id : `imp_${i + 1}`,
      from: e.from,
      to: e.to,
      weight: e.weight,
    });
  }

  return {
    valid: true,
    graph: {
      directed: obj.directed,
      nodes,
      edges,
    },
  };
}
