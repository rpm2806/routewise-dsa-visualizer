#include "Graph.hpp"
#include "Algorithms.hpp"

#include <iostream>
#include <cassert>
#include <cmath>
#include <string>
#include <vector>

using namespace routewise;

namespace {

int testsPassed = 0;
int testsFailed = 0;

void check(bool condition, const std::string& name) {
    if (condition) {
        testsPassed++;
        std::cout << "  [PASS] " << name << "\n";
    } else {
        testsFailed++;
        std::cerr << "  [FAIL] " << name << "\n";
    }
}

void testGraphMutations() {
    std::cout << "Running testGraphMutations...\n";
    Graph g(false);
    check(g.vertexCount() == 0, "Empty graph has 0 vertices");
    check(g.addVertex("A"), "Add vertex A");
    check(!g.addVertex("A"), "Reject duplicate vertex A");
    check(!g.addVertex(""), "Reject empty vertex ID");
    check(g.addVertex("B"), "Add vertex B");
    check(g.addVertex("C"), "Add vertex C");
    check(g.addEdge("A", "B", 5.0), "Add edge A-B weight 5");
    check(!g.addEdge("A", "B", 10.0), "Reject duplicate edge A-B");
    check(!g.addEdge("A", "Z", 3.0), "Reject edge to nonexistent vertex Z");
    check(g.edgeCount() == 1, "Undirected graph edgeCount is 1");
    check(g.hasEdge("B", "A"), "Undirected edge exists in reverse");
    check(g.updateEdgeWeight("A", "B", 8.0), "Update edge weight A-B to 8");
    check(g.getNeighbors("B")[0].weight == 8.0, "Reverse edge weight updated to 8");
    check(g.removeEdge("A", "B"), "Remove edge A-B");
    check(g.edgeCount() == 0, "Edge count is 0 after removal");
    check(g.addEdge("A", "C", 2.0), "Add edge A-C");
    check(g.removeVertex("A"), "Remove vertex A");
    check(!g.hasVertex("A"), "Vertex A removed");
    check(g.edgeCount() == 0, "Incident edges removed when vertex A removed");
}

void testBFSTraversalAndMinHops() {
    std::cout << "Running testBFSTraversalAndMinHops...\n";
    Graph g(false);
    for (const auto& id : {"A", "B", "C", "D", "E"}) g.addVertex(id);
    // Path 1: A -> B -> E (2 hops, heavy weights)
    // Path 2: A -> C -> D -> E (3 hops, light weights)
    g.addEdge("A", "B", 100.0);
    g.addEdge("B", "E", 100.0);
    g.addEdge("A", "C", 1.0);
    g.addEdge("C", "D", 1.0);
    g.addEdge("D", "E", 1.0);

    auto res = Algorithms::runBFS(g, "A", "E");
    check(res.success, "BFS succeeds");
    check(res.reachable, "E is reachable");
    check(res.totalCost == 2.0, "BFS finds minimum 2 hops regardless of weight");
    check(res.path == std::vector<std::string>({"A", "B", "E"}), "BFS path is A -> B -> E");
    check(!res.events.empty(), "BFS emits execution events");
}

void testDijkstraShortestPath() {
    std::cout << "Running testDijkstraShortestPath...\n";
    Graph g(true);
    for (const auto& id : {"A", "B", "C", "D", "E"}) g.addVertex(id);
    g.addEdge("A", "B", 10.0);
    g.addEdge("B", "E", 10.0);
    g.addEdge("A", "C", 2.0);
    g.addEdge("C", "D", 3.0);
    g.addEdge("D", "E", 4.0);
    g.addEdge("C", "B", 1.0);

    auto res = Algorithms::runDijkstra(g, "A", "E");
    check(res.success, "Dijkstra succeeds");
    check(res.reachable, "E is reachable");
    check(std::abs(res.totalCost - 9.0) < 1e-9, "Dijkstra optimal cost is 9 (A->C->D->E)");
    check(res.path == std::vector<std::string>({"A", "C", "D", "E"}), "Dijkstra path is A->C->D->E");
    check(!res.events.empty(), "Dijkstra emits execution events");
}

void testDijkstraRejectsNegativeWeights() {
    std::cout << "Running testDijkstraRejectsNegativeWeights...\n";
    Graph g(true);
    g.addVertex("A");
    g.addVertex("B");
    g.addEdge("A", "B", -3.0);

    auto res = Algorithms::runDijkstra(g, "A", "B");
    check(!res.success, "Dijkstra rejects negative edge weight");
    check(!res.error.empty(), "Dijkstra returns descriptive error message");
}

void testBellmanFordNegativeEdges() {
    std::cout << "Running testBellmanFordNegativeEdges...\n";
    Graph g(true);
    for (const auto& id : {"S", "A", "B", "T"}) g.addVertex(id);
    g.addEdge("S", "A", 4.0);
    g.addEdge("S", "B", 5.0);
    g.addEdge("A", "B", -3.0);
    g.addEdge("B", "T", 2.0);

    auto res = Algorithms::runBellmanFord(g, "S", "T");
    check(res.success, "Bellman-Ford succeeds with negative edge");
    check(!res.hasNegativeCycle, "No negative cycle detected");
    check(res.reachable, "T is reachable");
    check(std::abs(res.totalCost - 3.0) < 1e-9, "Bellman-Ford cost is 3 (S->A->B->T)");
    check(res.path == std::vector<std::string>({"S", "A", "B", "T"}), "Path is S->A->B->T");
}

void testBellmanFordNegativeCycle() {
    std::cout << "Running testBellmanFordNegativeCycle...\n";
    Graph g(true);
    for (const auto& id : {"S", "A", "B", "C"}) g.addVertex(id);
    g.addEdge("S", "A", 1.0);
    g.addEdge("A", "B", 2.0);
    g.addEdge("B", "C", -5.0);
    g.addEdge("C", "A", 1.0); // Cycle A->B->C->A has weight -2

    auto res = Algorithms::runBellmanFord(g, "S", "C");
    check(!res.success, "Bellman-Ford fails on reachable negative cycle");
    check(res.hasNegativeCycle, "hasNegativeCycle flag is true");
    check(res.path.empty(), "No invalid path returned on negative cycle");
}

void testDisconnectedAndEdgeCases() {
    std::cout << "Running testDisconnectedAndEdgeCases...\n";
    Graph g(true);
    g.addVertex("A");
    g.addVertex("B");
    g.addVertex("C");
    g.addEdge("A", "B", 5.0);

    // Unreachable destination
    auto bfsUnreach = Algorithms::runBFS(g, "A", "C");
    auto dijUnreach = Algorithms::runDijkstra(g, "A", "C");
    auto bfUnreach = Algorithms::runBellmanFord(g, "A", "C");
    check(bfsUnreach.success && !bfsUnreach.reachable && bfsUnreach.path.empty(), "BFS handles unreachable");
    check(dijUnreach.success && !dijUnreach.reachable && dijUnreach.path.empty(), "Dijkstra handles unreachable");
    check(bfUnreach.success && !bfUnreach.reachable && bfUnreach.path.empty(), "Bellman-Ford handles unreachable");

    // Source equals destination
    auto bfsSame = Algorithms::runBFS(g, "A", "A");
    auto dijSame = Algorithms::runDijkstra(g, "A", "A");
    auto bfSame = Algorithms::runBellmanFord(g, "A", "A");
    check(bfsSame.success && bfsSame.reachable && bfsSame.totalCost == 0.0 && bfsSame.path == std::vector<std::string>({"A"}), "BFS source==dest");
    check(dijSame.success && dijSame.reachable && dijSame.totalCost == 0.0 && dijSame.path == std::vector<std::string>({"A"}), "Dijkstra source==dest");
    check(bfSame.success && bfSame.reachable && bfSame.totalCost == 0.0 && bfSame.path == std::vector<std::string>({"A"}), "Bellman-Ford source==dest");

    // Invalid vertices
    check(!Algorithms::runBFS(g, "X", "A").success, "BFS rejects invalid source");
    check(!Algorithms::runDijkstra(g, "A", "Y").success, "Dijkstra rejects invalid destination");
    check(!Algorithms::runBellmanFord(Graph(), "A", "B").success, "Bellman-Ford rejects empty graph");
}

void testMultipleShortestPathsAndJson() {
    std::cout << "Running testMultipleShortestPathsAndJson...\n";
    Graph g(false);
    for (const auto& id : {"S", "A", "B", "T"}) g.addVertex(id);
    g.addEdge("S", "A", 3.0);
    g.addEdge("A", "T", 4.0);
    g.addEdge("S", "B", 2.0);
    g.addEdge("B", "T", 5.0);

    auto dij = Algorithms::runDijkstra(g, "S", "T");
    check(dij.success && dij.reachable && std::abs(dij.totalCost - 7.0) < 1e-9, "Multiple shortest paths cost is 7");
    check(dij.path.size() == 3 && dij.path.front() == "S" && dij.path.back() == "T", "Valid shortest path reconstructed");

    std::string json = dij.toJson();
    check(json.find("\"algorithm\":\"dijkstra\"") != std::string::npos, "JSON contains algorithm field");
    check(json.find("\"events\":[") != std::string::npos, "JSON contains events array");
}

} // namespace

int main() {
    std::cout << "=== RouteWise C++17 Engine Unit Tests ===\n";
    testGraphMutations();
    testBFSTraversalAndMinHops();
    testDijkstraShortestPath();
    testDijkstraRejectsNegativeWeights();
    testBellmanFordNegativeEdges();
    testBellmanFordNegativeCycle();
    testDisconnectedAndEdgeCases();
    testMultipleShortestPathsAndJson();

    std::cout << "\nSummary: " << testsPassed << " passed, " << testsFailed << " failed.\n";
    return testsFailed == 0 ? 0 : 1;
}
