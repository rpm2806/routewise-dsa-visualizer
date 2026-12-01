#include "Algorithms.hpp"
#include <cmath>
#include <queue>
#include <unordered_set>
#include <chrono>
#include <functional>
#include <sstream>
#include <iomanip>

namespace routewise {

namespace {

struct MinHeapItem {
    double distance;
    std::string id;

    bool operator>(const MinHeapItem& other) const {
        if (distance != other.distance) {
            return distance > other.distance;
        }
        return id > other.id;
    }
};

using MinHeap = std::priority_queue<MinHeapItem, std::vector<MinHeapItem>, std::greater<MinHeapItem>>;

std::vector<PQEntry> snapshotPQ(MinHeap pq) {
    std::vector<PQEntry> out;
    while (!pq.empty()) {
        auto top = pq.top();
        pq.pop();
        out.push_back(PQEntry{top.id, top.distance});
    }
    return out;
}

std::string formatWeight(double w) {
    std::ostringstream oss;
    oss << std::setprecision(6) << w;
    return oss.str();
}

} // namespace

AlgorithmResult Algorithms::runDijkstra(
    const Graph& graph,
    const std::string& source,
    const std::string& destination
) {
    auto startTime = std::chrono::high_resolution_clock::now();

    AlgorithmResult result;
    result.algorithm = "dijkstra";

    if (graph.vertexCount() == 0) {
        result.error = "Graph is empty. Add at least one vertex before running Dijkstra's algorithm.";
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
    if (graph.hasNegativeWeights()) {
        result.error = "Dijkstra's algorithm does not support negative edge weights. Use Bellman-Ford instead.";
        return result;
    }

    const auto vertices = graph.getVertices();
    std::unordered_map<std::string, double> distances;
    std::unordered_map<std::string, std::string> parents;
    std::unordered_set<std::string> settled;
    std::vector<std::string> visitedOrder;
    std::vector<std::pair<std::string, std::string>> relaxedEdges;

    for (const auto& v : vertices) {
        distances[v] = INF_DIST;
    }
    distances[source] = 0.0;

    MinHeap pq;
    pq.push(MinHeapItem{0.0, source});

    int step = 0;
    {
        ExecutionEvent ev;
        ev.step = step++;
        ev.type = "init";
        ev.currentNode = source;
        ev.visitedNodes = visitedOrder;
        ev.distances = distances;
        ev.parents = parents;
        ev.priorityQueue = snapshotPQ(pq);
        ev.description = "Initialized Dijkstra at source '" + source + "' (dist = 0).";
        result.events.push_back(std::move(ev));
    }

    while (!pq.empty()) {
        MinHeapItem current = pq.top();
        pq.pop();
        const std::string u = current.id;

        if (settled.find(u) != settled.end()) {
            continue;
        }

        settled.insert(u);
        visitedOrder.push_back(u);

        {
            ExecutionEvent ev;
            ev.step = step++;
            ev.type = "visit";
            ev.currentNode = u;
            ev.visitedNodes = visitedOrder;
            ev.distances = distances;
            ev.parents = parents;
            ev.priorityQueue = snapshotPQ(pq);
            ev.relaxedEdges = relaxedEdges;
            ev.description = "Settled vertex '" + u + "' with shortest distance " +
                formatWeight(distances[u]) + ".";
            result.events.push_back(std::move(ev));
        }

        if (u == destination) {
            break;
        }

        const auto& neighbors = graph.getNeighbors(u);
        for (const auto& edge : neighbors) {
            const std::string& v = edge.to;
            if (settled.find(v) != settled.end()) {
                continue;
            }

            result.processedEdges++;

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
                ev.priorityQueue = snapshotPQ(pq);
                ev.relaxedEdges = relaxedEdges;
                ev.description = "Examining edge " + u + " -> " + v +
                    " (weight = " + formatWeight(edge.weight) + ").";
                result.events.push_back(std::move(ev));
            }

            double candidate = distances[u] + edge.weight;
            if (candidate < distances[v]) {
                distances[v] = candidate;
                parents[v] = u;
                pq.push(MinHeapItem{candidate, v});
                relaxedEdges.emplace_back(u, v);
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
                ev.priorityQueue = snapshotPQ(pq);
                ev.relaxedEdges = relaxedEdges;
                ev.description = "Relaxed " + u + " -> " + v + ": updated dist[" + v +
                    "] = " + formatWeight(candidate) + ".";
                result.events.push_back(std::move(ev));
            }
        }
    }

    result.success = true;
    result.visitedCount = static_cast<int>(visitedOrder.size());
    result.finalDistances = distances;

    if (!std::isinf(distances[destination])) {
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
        ev.priorityQueue = snapshotPQ(pq);
        ev.relaxedEdges = relaxedEdges;
        if (result.reachable) {
            ev.description = "Dijkstra complete. Optimal path cost to '" + destination +
                "' is " + formatWeight(result.totalCost) + ".";
        } else {
            ev.description = "Dijkstra complete. Destination '" + destination +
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
