#pragma once

#include "Graph.hpp"
#include "ExecutionEvent.hpp"
#include <string>
#include <vector>
#include <unordered_map>
#include <limits>

namespace routewise {

constexpr double INF_DIST = std::numeric_limits<double>::infinity();

struct AlgorithmResult {
    bool success = false;
    std::string error;
    std::string algorithm;
    bool hasNegativeCycle = false;
    bool reachable = false;
    double totalCost = 0.0;
    std::vector<std::string> path;
    int visitedCount = 0;
    int processedEdges = 0;
    int relaxationCount = 0;
    double executionTimeMs = 0.0;
    std::vector<ExecutionEvent> events;
    std::unordered_map<std::string, double> finalDistances;

    std::string toJson() const;
};

class Algorithms {
public:
    static AlgorithmResult runBFS(
        const Graph& graph,
        const std::string& source,
        const std::string& destination
    );

    static AlgorithmResult runDijkstra(
        const Graph& graph,
        const std::string& source,
        const std::string& destination
    );

    static AlgorithmResult runBellmanFord(
        const Graph& graph,
        const std::string& source,
        const std::string& destination
    );
};

// Shared JSON escaping and path reconstruction helpers
std::string escapeJson(const std::string& s);
std::vector<std::string> reconstructPath(
    const std::string& source,
    const std::string& destination,
    const std::unordered_map<std::string, std::string>& parents
);

} // namespace routewise
