#include "Algorithms.hpp"
#include <cmath>
#include <queue>
#include <unordered_set>
#include <chrono>
#include <sstream>

namespace routewise {

namespace {
std::vector<PQEntry> snapshotQueue(
    std::queue<std::string> q,
    const std::unordered_map<std::string, double>& distances
) {
    std::vector<PQEntry> out;
    while (!q.empty()) {
        std::string id = q.front();
        q.pop();
        double d = INF_DIST;
        auto it = distances.find(id);
        if (it != distances.end()) d = it->second;
        out.push_back(PQEntry{id, d});
    }
    return out;
}
} // namespace

AlgorithmResult Algorithms::runBFS(
    const Graph& graph,
    const std::string& source,
    const std::string& destination
) {
    auto startTime = std::chrono::high_resolution_clock::now();

    AlgorithmResult result;
    result.algorithm = "bfs";

    if (graph.vertexCount() == 0) {
        result.error = "Graph is empty. Add at least one vertex before running BFS.";
        return result;
    }
    if (!graph.hasVertex(source)) {
        result.error = "Source vertex '" + source + "' does not exist in the graph.";
        return result;
    }
    if (!graph.hasVertex(destination)) {
        result.error = "Destination vertex '" + destination + "' does not exist in the graph.";
        return result;
    }

    const auto vertices = graph.getVertices();
    std::unordered_map<std::string, double> distances;
    std::unordered_map<std::string, std::string> parents;
    std::unordered_set<std::string> visitedSet;
    std::vector<std::string> visitedOrder;
    std::vector<std::pair<std::string, std::string>> treeEdges;

    for (const auto& v : vertices) {
        distances[v] = INF_DIST;
    }
    distances[source] = 0.0;

    std::queue<std::string> q;
    q.push(source);
    visitedSet.insert(source);
    visitedOrder.push_back(source);

    int step = 0;
    {
        ExecutionEvent ev;
        ev.step = step++;
        ev.type = "init";
        ev.currentNode = source;
        ev.visitedNodes = visitedOrder;
        ev.distances = distances;
        ev.parents = parents;
        ev.priorityQueue = snapshotQueue(q, distances);
        ev.description = "Initialized BFS at source '" + source + "' (distance = 0 hops).";
        result.events.push_back(std::move(ev));
    }

    bool foundDestination = (source == destination);

    while (!q.empty()) {
        std::string u = q.front();
        q.pop();

        {
            ExecutionEvent ev;
            ev.step = step++;
            ev.type = "visit";
            ev.currentNode = u;
            ev.visitedNodes = visitedOrder;
            ev.distances = distances;
            ev.parents = parents;
            ev.priorityQueue = snapshotQueue(q, distances);
            ev.relaxedEdges = treeEdges;
            ev.description = "Dequeued '" + u + "' (hop distance = " +
                std::to_string(static_cast<int>(distances[u])) + ").";
            result.events.push_back(std::move(ev));
        }

        if (u == destination) {
            foundDestination = true;
            break;
        }

        const auto& neighbors = graph.getNeighbors(u);
        for (const auto& edge : neighbors) {
            result.processedEdges++;
            const std::string& v = edge.to;

            {
                ExecutionEvent ev;
                ev.step = step++;
                ev.type = "examine_edge";
                ev.currentNode = u;
                ev.activeEdgeFrom = u;
                ev.activeEdgeTo = v;
                ev.visitedNodes = visitedOrder;
                ev.distances = distances;
                ev.parents = parents;
                ev.priorityQueue = snapshotQueue(q, distances);
                ev.relaxedEdges = treeEdges;
                ev.description = "Examining edge " + u + " -> " + v +
                    " (BFS treats all edges as 1 hop).";
                result.events.push_back(std::move(ev));
            }

            if (visitedSet.find(v) == visitedSet.end()) {
                visitedSet.insert(v);
                visitedOrder.push_back(v);
                distances[v] = distances[u] + 1.0;
                parents[v] = u;
                q.push(v);
                treeEdges.emplace_back(u, v);
                result.relaxationCount++;

                ExecutionEvent ev;
                ev.step = step++;
                ev.type = "relax";
                ev.currentNode = u;
                ev.activeEdgeFrom = u;
                ev.activeEdgeTo = v;
                ev.visitedNodes = visitedOrder;
                ev.distances = distances;
                ev.parents = parents;
                ev.priorityQueue = snapshotQueue(q, distances);
                ev.relaxedEdges = treeEdges;
                ev.description = "Discovered '" + v + "' via '" + u + "' at " +
                    std::to_string(static_cast<int>(distances[v])) + " hops; enqueued.";
                result.events.push_back(std::move(ev));
            }
        }
    }

    result.success = true;
    result.visitedCount = static_cast<int>(visitedOrder.size());
    result.finalDistances = distances;

    if (foundDestination && !std::isinf(distances[destination])) {
        result.path = reconstructPath(source, destination, parents);
        result.reachable = !result.path.empty();
        result.totalCost = result.reachable ? distances[destination] : 0.0;
    } else {
        result.reachable = false;
        result.totalCost = 0.0;
    }

    {
        ExecutionEvent ev;
        ev.step = step++;
        ev.type = "complete";
        ev.currentNode = result.reachable ? destination : "";
        ev.visitedNodes = visitedOrder;
        ev.distances = distances;
        ev.parents = parents;
        ev.priorityQueue = snapshotQueue(q, distances);
        ev.relaxedEdges = treeEdges;
        if (result.reachable) {
            ev.description = "BFS complete. Shortest path to '" + destination + "' has " +
                std::to_string(static_cast<int>(result.totalCost)) + " hop(s).";
        } else {
            ev.description = "BFS complete. Destination '" + destination +
                "' is unreachable from '" + source + "'.";
        }
        result.events.push_back(std::move(ev));
    }

    auto endTime = std::chrono::high_resolution_clock::now();
    result.executionTimeMs =
        std::chrono::duration<double, std::milli>(endTime - startTime).count();

    return result;
}

} // namespace routewise
