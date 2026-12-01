# RouteWise — Interactive Pathfinding & Route Optimization Platform

> **"Visualize the algorithms behind every route."**

RouteWise is a production-grade interactive graph algorithm and route optimization workbench powered by a **C++17** algorithm engine compiled to **WebAssembly (Emscripten)** and a **React + TypeScript + Tailwind CSS** developer-tool interface.

---

## Features

- **Real C++17 WebAssembly Engine**: Graph representation (`Adjacency List`), `std::queue` (BFS), `std::priority_queue` min-heap (Dijkstra), and edge-relaxation / negative-cycle detection (Bellman-Ford) execute in compiled C++17 WASM — never simulated in JS.
- **Deterministic Step-by-Step Execution Trace**: Every algorithm emits structured execution events (visited nodes, active edge, relaxed edges, tentative distances, parent pointers, and priority queue snapshots).
- **Interactive SVG Graph Editor**:
  - Click canvas to create nodes, drag-and-drop to reposition, pan & zoom.
  - Create directed or undirected weighted edges, edit weights inline, or delete elements.
  - 7 built-in presets (Small City Network, Complex Transportation Network, Sparse Graph, Dense Graph, Disconnected Graph, Graph With Negative Weights, Graph With Multiple Shortest Paths).
  - Random graph generator + validated JSON import/export.
  - Keyboard shortcuts (`Space` Play/Pause, `←`/`→` Step, `R` Reset, `Delete` Remove).
- **Algorithm Performance Comparison**: Execute BFS, Dijkstra, and Bellman-Ford against the same graph with real `std::chrono::high_resolution_clock` timings, visited counts, processed edges, and relaxation counts.
- **Learn DSA Reference**: Interactive guide covering Graphs, Adjacency Lists, BFS, Dijkstra, Bellman-Ford, Priority Queues, Min Heaps, Time Complexity, and Space Complexity.

---

## Architecture

```mermaid
flowchart LR
  UI["React 19 + TypeScript UI\n(Visualizer / Compare / Learn)"] -->|Graph + Query| WASM["WASM Bridge\n(wasmEngine.ts)"]
  WASM -->|embind| CPP["C++17 GraphEngine\n(routewise.wasm)"]
  CPP --> G["Graph Adjacency List\n(Graph.cpp)"]
  CPP --> BFS["BFS\n(std::queue)"]
  CPP --> DIJ["Dijkstra\n(std::priority_queue)"]
  CPP --> BF["Bellman-Ford\n(V-1 + Cycle Check)"]
  BFS & DIJ & BF -->|ExecutionEvent Trace JSON| UI
```

---

## Technology Stack

- **Algorithm Engine**: C++17, STL (`std::vector`, `std::unordered_map`, `std::queue`, `std::priority_queue`), Emscripten (`embind`) -> WebAssembly
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide React
- **Testing**: Native C++17 unit test suite (`52` assertions), Vitest + Testing Library
- **CI/CD & Hosting**: GitHub Actions, Vercel

---

## Complexity Analysis

| Algorithm | Data Structure | Time Complexity | Space Complexity | Negative Weights |
|---|---|---|---|---|
| **BFS** | `std::queue` | $O(V + E)$ | $O(V)$ | Ignored (unweighted hops) |
| **Dijkstra** | `std::priority_queue` (Min-Heap) | $O((V + E) \log V)$ | $O(V + E)$ | Rejected |
| **Bellman-Ford** | Edge List + Distance/Parent Arrays | $O(V \cdot E)$ | $O(V)$ | Supported + Cycle Detection |

---

## Local Setup

### 1. Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### 2. Compile C++17 Engine to WebAssembly (Optional — prebuilt binary included in `frontend/public/wasm/`)
With Emscripten SDK (`emsdk`) activated:
```bash
em++ -std=c++17 -O3 --bind -I engine/include \
  engine/src/Graph.cpp \
  engine/src/AlgorithmsCommon.cpp \
  engine/src/BFS.cpp \
  engine/src/Dijkstra.cpp \
  engine/src/BellmanFord.cpp \
  engine/src/bindings.cpp \
  -sMODULARIZE=1 -sEXPORT_ES6=1 -sEXPORT_NAME=createRouteWiseModule \
  -sALLOW_MEMORY_GROWTH=1 -sENVIRONMENT=web,worker \
  -o frontend/public/wasm/routewise.js
```

### 3. Run Tests
**C++17 Engine Tests:**
```bash
g++ -std=c++17 -O2 -I engine/include \
  engine/src/Graph.cpp engine/src/AlgorithmsCommon.cpp \
  engine/src/BFS.cpp engine/src/Dijkstra.cpp \
  engine/src/BellmanFord.cpp engine/tests/test_engine.cpp \
  -o engine/build/test_engine
./engine/build/test_engine
```

**Frontend Tests:**
```bash
cd frontend
npm test
```

---

## License

MIT License — see [LICENSE](./LICENSE).
