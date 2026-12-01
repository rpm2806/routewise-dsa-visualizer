#include "Algorithms.hpp"
#include <cmath>
#include <unordered_set>
#include <chrono>
#include <sstream>
#include <iomanip>

namespace routewise {

namespace {
struct FlatEdge {
    std::string from;
    std::string to;
    double weight;
};

std::string formatWeight(double w) {
    std::ostringstream oss;
    oss << std::setprecision(6) << w;
    return oss.str();
}
} // namespace

AlgorithmResult Algorithms::runBellmanFord(
    const Graph& graph,
    const std::string& source,
    const std::string& destination
) {
    auto startTime = std::chrono::high_resolution_clock::now();

    AlgorithmResult result;
    result.algorithm = "bellman-ford";

    if (graph.vertexCount() == 0) {
        result.error = "Graph is empty. Add at least one vertex before running Bellman-Ford.";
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
    const size_t V = vertices.size();

    std::vector<FlatEdge> allEdges;
    for (const auto& u : vertices) {
        for (const auto& e : graph.getNeighbors(u)) {
            allEdges.push_back(FlatEdge{u, e.to, e.weight});
        }
    }

    std::unordered_map<std::string, double> distances;
    std::unordered_map<std::string, std::string> parents;
    std::unordered_set<std::string> visitedSet;
    std::vector<std::string> visitedOrder;
    std::vector<std::pair<std::string, std::string>> relaxedEdges;

    for (const auto& v : vertices) {
        distances[v] = INF_DIST;
    }
    distances[source] = 0.0;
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
        ev.description = "Initialized Bellman-Ford at source '" + source +
            "' (V = " + std::to_string(V) + ", max iterations = " +
            std::to_string(V > 0 ? V - 1 : 0) + ").";
        result.events.push_back(std::move(ev));
    }

    for (size_t iter = 1; iter < V; ++iter) {
        bool relaxedAny = false;

        for (const auto& edge : allEdges) {
            if (std::isinf(distances[edge.from])) {
                continue;
            }

            result.processedEdges++;

            {
                ExecutionEvent ev;
                ev.step = step++;
                ev.type = "examine_edge";
                ev.currentNode = edge.from;
                ev.activeEdgeFrom = edge.from;
                ev.activeEdgeTo = edge.to;
                ev.visitedNodes = visitedOrder;
                ev.distances = distances;
                ev.parents = parents;
                ev.relaxedEdges = relaxedEdges;
                ev.description = "Iteration " + std::to_string(iter) + ": examining " +
                    edge.from + " -> " + edge.to + " (weight = " +
                    formatWeight(edge.weight) + ").";
                result.events.push_back(std::move(ev));
            }

            double candidate = distances[edge.from] + edge.weight;
            if (candidate < distances[edge.to]) {
                distances[edge.to] = candidate;
                parents[edge.to] = edge.from;
                relaxedAny = true;
                result.relaxationCount++;
                relaxedEdges.emplace_back(edge.from, edge.to);

                if (visitedSet.find(edge.to) == visitedSet.end()) {
                    visitedSet.insert(edge.to);
                    visitedOrder.push_back(edge.to);
                }

                ExecutionEvent ev;
                ev.step = step++;
                ev.type = "relax";
                ev.currentNode = edge.from;
                ev.activeEdgeFrom = edge.from;
                ev.activeEdgeTo = edge.to;
                ev.visitedNodes = visitedOrder;
                ev.distances = distances;
                ev.parents = parents;
                ev.relaxedEdges = relaxedEdges;
                ev.description = "Iteration " + std::to_string(iter) + ": relaxed " +
                    edge.from + " -> " + edge.to + ", dist[" + edge.to + "] = " +
                    formatWeight(candidate) + ".";
                result.events.push_back(std::move(ev));
            }
        }

        if (!relaxedAny) {
            ExecutionEvent ev;
            ev.step = step++;
            ev.type = "early_stop";
            ev.visitedNodes = visitedOrder;
            ev.distances = distances;
            ev.parents = parents;
            ev.relaxedEdges = relaxedEdges;
            ev.description = "Iteration " + std::to_string(iter) +
                ": no edges relaxed — stopping early.";
            result.events.push_back(std::move(ev));
            break;
        }
    }

    // V-th iteration: detect reachable negative weight cycle
    for (const auto& edge : allEdges) {
        if (std::isinf(distances[edge.from])) {
            continue;
        }
        result.processedEdges++;
        if (distances[edge.from] + edge.weight < distances[edge.to]) {
            result.hasNegativeCycle = true;
            result.success = false;
            result.reachable = false;
            result.totalCost = 0.0;
            result.error = "Reachable negative weight cycle detected via edge " +
                edge.from + " -> " + edge.to + ". Shortest paths are undefined.";

            ExecutionEvent ev;
            ev.step = step++;
            ev.type = "negative_cycle";
            ev.currentNode = edge.from;
            ev.activeEdgeFrom = edge.from;
            ev.activeEdgeTo = edge.to;
            ev.visitedNodes = visitedOrder;
            ev.distances = distances;
            ev.parents = parents;
            ev.relaxedEdges = relaxedEdges;
            ev.description = result.error;
            result.events.push_back(std::move(ev));

            auto endTime = std::chrono::high_resolution_clock::now();
            result.executionTimeMs =
                std::chrono::duration<double, std::milli>(endTime - startTime).count();
            result.visitedCount = static_cast<int>(visitedOrder.size());
            result.finalDistances = distances;
            return result;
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
        ev.relaxedEdges = relaxedEdges;
        if (result.reachable) {
            ev.description = "Bellman-Ford complete. Optimal path cost to '" + destination +
                "' is " + formatWeight(result.totalCost) + ".";
        } else {
            ev.description = "Bellman-Ford complete. Destination '" + destination +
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
