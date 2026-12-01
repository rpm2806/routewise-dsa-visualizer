import type { AlgorithmType } from '../types/graph';

export interface AlgorithmMeta {
  id: AlgorithmType;
  name: string;
  shortName: string;
  timeComplexity: string;
  spaceComplexity: string;
  weightedSupport: string;
  negativeWeightSupport: boolean;
  summary: string;
  dataStructure: string;
}

export const ALGORITHM_META: Record<AlgorithmType, AlgorithmMeta> = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    shortName: 'BFS',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    weightedSupport: 'Unweighted (ignores edge weights; minimizes hop count)',
    negativeWeightSupport: false,
    summary:
      'Explores vertices layer by layer using a FIFO queue. Guarantees the shortest path in terms of edge count (hops) on unweighted graphs.',
    dataStructure: 'std::queue',
  },
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    shortName: 'Dijkstra',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V + E)',
    weightedSupport: 'Non-negative weights (w >= 0)',
    negativeWeightSupport: false,
    summary:
      'Greedily settles the unsettled vertex with minimum tentative distance using a binary min-heap priority queue.',
    dataStructure: 'std::priority_queue (Min-Heap)',
  },
  'bellman-ford': {
    id: 'bellman-ford',
    name: 'Bellman-Ford Algorithm',
    shortName: 'Bellman-Ford',
    timeComplexity: 'O(V * E)',
    spaceComplexity: 'O(V)',
    weightedSupport: 'Arbitrary weights (supports negative edges & detects negative cycles)',
    negativeWeightSupport: true,
    summary:
      'Relaxes all edges up to V - 1 times with early termination and runs a V-th pass to detect reachable negative-weight cycles.',
    dataStructure: 'Edge List + Distance/Parent Arrays',
  },
};

export interface LearnTopic {
  id: string;
  title: string;
  badge: string;
  concept: string;
  visualExample: string;
  pseudocode: string;
  realWorld: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export const LEARN_TOPICS: LearnTopic[] = [
  {
    id: 'graphs',
    title: 'Graphs (V, E)',
    badge: 'Foundation',
    concept:
      'A graph G = (V, E) models pairwise relationships between entities (vertices V) connected by links (edges E). Edges can be directed (one-way) or undirected (two-way) and may carry numeric weights representing distance, latency, or cost.',
    visualExample:
      'City intersections = vertices; road segments = edges; travel minutes = edge weights.',
    pseudocode: `struct Graph {
  bool directed;
  vector<Vertex> vertices;
  unordered_map<string, vector<Edge>> adj;
};`,
    realWorld: 'Road navigation maps, airline flight networks, internet BGP routing, social graphs.',
    timeComplexity: 'Depends on representation',
    spaceComplexity: 'O(V + E) with adjacency list',
  },
  {
    id: 'adjacency-lists',
    title: 'Adjacency Lists',
    badge: 'Representation',
    concept:
      'An adjacency list stores, for each vertex u, a dynamic list of outgoing edges (v, weight). Unlike an adjacency matrix (O(V^2) space), it only allocates memory for edges that actually exist, making it ideal for sparse real-world road networks.',
    visualExample:
      'Hub -> [(North, 4), (Mid, 2), (South, 7)] instead of storing zeros for every non-connected city.',
    pseudocode: `for (const Edge& e : adj[u]) {
  // Iterate only over neighbors of u: deg(u) steps
  relax(u, e.to, e.weight);
}`,
    realWorld: 'OpenStreetMap routing engines (OSRM, Valhalla) where average road intersection degree is ~3–4.',
    timeComplexity: 'O(1) edge insertion; O(deg(u)) neighbor scan',
    spaceComplexity: 'O(V + E)',
  },
  {
    id: 'bfs',
    title: 'Breadth-First Search (BFS)',
    badge: 'Unweighted Shortest Path',
    concept:
      'BFS visits vertices in non-decreasing order of hop distance from the source using a FIFO queue. The first time a vertex is dequeued/discovered, its path from the source has the minimum possible number of edges.',
    visualExample:
      'Wavefront expanding 1 hop, 2 hops, 3 hops outward from the source node.',
    pseudocode: `queue<Node> q;
dist[source] = 0; q.push(source);
while (!q.empty()) {
  u = q.front(); q.pop();
  for (v : adj[u]) {
    if (!visited[v]) {
      visited[v] = true;
      dist[v] = dist[u] + 1;
      parent[v] = u;
      q.push(v);
    }
  }
}`,
    realWorld: 'Social network degrees of separation, unweighted network broadcast, minimum-transfer transit hops.',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
  },
  {
    id: 'dijkstra',
    title: "Dijkstra's Algorithm",
    badge: 'Greedy Weighted',
    concept:
      "Maintains a tentative distance dist[v] for every vertex and repeatedly extracts the unsettled vertex u with the smallest tentative distance from a min-heap. Because all edge weights are non-negative, once u is popped with its minimum key, no future path can improve dist[u].",
    visualExample:
      'Settling nodes in increasing order of cumulative travel time: 0 -> 2 -> 3 -> 7 -> 9.',
    pseudocode: `priority_queue<pair<double, Node>, vector<...>, greater<>> pq;
dist[source] = 0; pq.push({0, source});
while (!pq.empty()) {
  auto [d, u] = pq.top(); pq.pop();
  if (settled[u]) continue;
  settled[u] = true;
  for (auto [v, w] : adj[u]) {
    if (dist[u] + w < dist[v]) {
      dist[v] = dist[u] + w;
      parent[v] = u;
      pq.push({dist[v], v});
    }
  }
}`,
    realWorld: 'Google Maps / Apple Maps core shortest-path queries (often paired with A* or Contraction Hierarchies).',
    timeComplexity: 'O((V + E) log V) with binary heap',
    spaceComplexity: 'O(V + E)',
  },
  {
    id: 'bellman-ford',
    title: 'Bellman-Ford Algorithm',
    badge: 'Dynamic Programming',
    concept:
      'Relaxes every edge in the graph up to V - 1 times. After k iterations, all shortest paths using at most k edges are exact. If any edge can still be relaxed on the V-th pass, a negative-weight cycle is reachable from the source.',
    visualExample:
      'Iterative passes propagating negative-weight discounts across edges until convergence.',
    pseudocode: `dist[source] = 0;
for (int i = 1; i < V; ++i) {
  bool changed = false;
  for (auto [u, v, w] : edges) {
    if (dist[u] + w < dist[v]) {
      dist[v] = dist[u] + w;
      parent[v] = u;
      changed = true;
    }
  }
  if (!changed) break;
}
// V-th pass checks for reachable negative cycles`,
    realWorld: 'Currency arbitrage detection, distance-vector network routing (RIP), graphs with credits/rebates.',
    timeComplexity: 'O(V * E)',
    spaceComplexity: 'O(V)',
  },
  {
    id: 'priority-queues',
    title: 'Priority Queues',
    badge: 'Abstract Data Type',
    concept:
      'A Priority Queue is an abstract data type where every element has a priority key and the element with the highest (or lowest, for a min-priority queue) priority is always served first, rather than FIFO.',
    visualExample:
      'Emergency triage or Dijkstra frontier: always process the closest unvisited intersection next.',
    pseudocode: `pq.push({distance, nodeId}); // O(log N)
auto best = pq.top();        // O(1)
pq.pop();                    // O(log N)`,
    realWorld: 'OS CPU task scheduling, event-driven network simulators, Dijkstra and A* search.',
    timeComplexity: 'O(log V) push/pop, O(1) peek',
    spaceComplexity: 'O(V) to O(E) entries',
  },
  {
    id: 'min-heaps',
    title: 'Binary Min-Heaps',
    badge: 'Data Structure',
    concept:
      'A binary min-heap is a complete binary tree stored contiguously in an array where every parent key is <= its children. Parent and child indices are computed with simple arithmetic: left = 2i + 1, right = 2i + 2, parent = (i - 1) / 2.',
    visualExample:
      'Array [0, 2, 4, 7, 5, 9] represents a balanced tree with 0 always at index 0.',
    pseudocode: `// Sift up on insert:
while (i > 0 && heap[parent(i)] > heap[i]) {
  swap(heap[i], heap[parent(i)]);
  i = parent(i);
}`,
    realWorld: 'Backing implementation of C++ std::priority_queue<T, vector<T>, greater<T>>.',
    timeComplexity: 'O(log N) insert/extract-min, O(1) min',
    spaceComplexity: 'O(N) contiguous array',
  },
  {
    id: 'time-complexity',
    title: 'Time Complexity Analysis',
    badge: 'Asymptotics',
    concept:
      'Big-O notation characterizes how operation counts scale with input size V (vertices) and E (edges). Theoretical complexity predicts asymptotic scaling on large graphs, whereas wall-clock microseconds on small graphs can be dominated by constant factors and cache effects.',
    visualExample:
      'On 10,000 nodes, O((V+E) log V) completes in milliseconds while O(V*E) can take seconds.',
    pseudocode: `BFS:          O(V + E)
Dijkstra:     O((V + E) log V)
Bellman-Ford: O(V * E)`,
    realWorld: 'Choosing the right algorithm for latency SLAs in production routing services.',
    timeComplexity: 'Asymptotic upper bound',
    spaceComplexity: 'N/A',
  },
  {
    id: 'space-complexity',
    title: 'Space Complexity Analysis',
    badge: 'Memory Footprint',
    concept:
      'Measures auxiliary memory required beyond the input graph: distance maps, parent pointers, visited sets, and frontier queues. Lazy-deletion Dijkstra can hold up to O(E) stale entries in the priority queue, while Bellman-Ford needs only O(V) auxiliary arrays.',
    visualExample:
      'dist[] + parent[] + visited[] = O(V) per-node state.',
    pseudocode: `unordered_map<string, double> dist;   // O(V)
unordered_map<string, string> parent; // O(V)
unordered_set<string> settled;        // O(V)`,
    realWorld: 'Memory-constrained embedded GPS units and WebAssembly linear memory budgets.',
    timeComplexity: 'N/A',
    spaceComplexity: 'O(V) to O(V + E)',
  },
];
