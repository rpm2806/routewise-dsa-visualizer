#pragma once

#include <string>
#include <vector>
#include <unordered_map>
#include <utility>

namespace routewise {

struct PQEntry {
    std::string id;
    double distance;
};

struct ExecutionEvent {
    int step = 0;
    std::string type;
    std::string currentNode;
    std::string activeEdgeFrom;
    std::string activeEdgeTo;
    std::vector<std::string> visitedNodes;
    std::unordered_map<std::string, double> distances;
    std::unordered_map<std::string, std::string> parents;
    std::vector<PQEntry> priorityQueue;
    std::vector<std::pair<std::string, std::string>> relaxedEdges;
    std::string description;
};

} // namespace routewise
