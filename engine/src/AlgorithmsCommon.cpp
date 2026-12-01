#include "Algorithms.hpp"
#include <cmath>
#include <sstream>
#include <iomanip>
#include <algorithm>
#include <unordered_set>

namespace routewise {

std::string escapeJson(const std::string& s) {
    std::ostringstream oss;
    for (char c : s) {
        switch (c) {
            case '"':  oss << "\\\""; break;
            case '\\': oss << "\\\\"; break;
            case '\b': oss << "\\b"; break;
            case '\f': oss << "\\f"; break;
            case '\n': oss << "\\n"; break;
            case '\r': oss << "\\r"; break;
            case '\t': oss << "\\t"; break;
            default:
                if (static_cast<unsigned char>(c) < 0x20) {
                    oss << "\\u00"
                        << std::hex << std::setw(2) << std::setfill('0')
                        << static_cast<int>(static_cast<unsigned char>(c))
                        << std::dec;
                } else {
                    oss << c;
                }
        }
    }
    return oss.str();
}

std::vector<std::string> reconstructPath(
    const std::string& source,
    const std::string& destination,
    const std::unordered_map<std::string, std::string>& parents
) {
    std::vector<std::string> path;
    if (source == destination) {
        path.push_back(source);
        return path;
    }

    std::string curr = destination;
    std::unordered_set<std::string> seen;
    while (curr != source) {
        if (seen.count(curr)) {
            return {}; // Cycle guard
        }
        seen.insert(curr);
        path.push_back(curr);
        auto it = parents.find(curr);
        if (it == parents.end() || it->second.empty()) {
            return {}; // Unreachable
        }
        curr = it->second;
    }
    path.push_back(source);
    std::reverse(path.begin(), path.end());
    return path;
}

namespace {
void writeNumberOrNull(std::ostringstream& oss, double val) {
    if (std::isinf(val) || std::isnan(val)) {
        oss << "null";
    } else {
        oss << std::setprecision(12) << val;
    }
}
} // namespace

std::string AlgorithmResult::toJson() const {
    std::ostringstream oss;
    oss << "{";
    oss << "\"success\":" << (success ? "true" : "false") << ",";
    oss << "\"error\":\"" << escapeJson(error) << "\",";
    oss << "\"algorithm\":\"" << escapeJson(algorithm) << "\",";
    oss << "\"hasNegativeCycle\":" << (hasNegativeCycle ? "true" : "false") << ",";
    oss << "\"reachable\":" << (reachable ? "true" : "false") << ",";
    oss << "\"totalCost\":"; writeNumberOrNull(oss, totalCost); oss << ",";

    oss << "\"path\":[";
    for (size_t i = 0; i < path.size(); ++i) {
        if (i > 0) oss << ",";
        oss << "\"" << escapeJson(path[i]) << "\"";
    }
    oss << "],";

    oss << "\"visitedCount\":" << visitedCount << ",";
    oss << "\"processedEdges\":" << processedEdges << ",";
    oss << "\"relaxationCount\":" << relaxationCount << ",";
    oss << "\"executionTimeMs\":" << std::fixed << std::setprecision(6) << executionTimeMs << ",";

    oss << "\"finalDistances\":{";
    bool firstDist = true;
    for (const auto& kv : finalDistances) {
        if (!firstDist) oss << ",";
        firstDist = false;
        oss << "\"" << escapeJson(kv.first) << "\":";
        writeNumberOrNull(oss, kv.second);
    }
    oss << "},";

    oss << "\"events\":[";
    for (size_t i = 0; i < events.size(); ++i) {
        const auto& ev = events[i];
        if (i > 0) oss << ",";
        oss << "{";
        oss << "\"step\":" << ev.step << ",";
        oss << "\"type\":\"" << escapeJson(ev.type) << "\",";
        oss << "\"currentNode\":\"" << escapeJson(ev.currentNode) << "\",";
        oss << "\"activeEdgeFrom\":\"" << escapeJson(ev.activeEdgeFrom) << "\",";
        oss << "\"activeEdgeTo\":\"" << escapeJson(ev.activeEdgeTo) << "\",";

        oss << "\"visitedNodes\":[";
        for (size_t j = 0; j < ev.visitedNodes.size(); ++j) {
            if (j > 0) oss << ",";
            oss << "\"" << escapeJson(ev.visitedNodes[j]) << "\"";
        }
        oss << "],";

        oss << "\"distances\":{";
        bool f1 = true;
        for (const auto& kv : ev.distances) {
            if (!f1) oss << ",";
            f1 = false;
            oss << "\"" << escapeJson(kv.first) << "\":";
            writeNumberOrNull(oss, kv.second);
        }
        oss << "},";

        oss << "\"parents\":{";
        bool f2 = true;
        for (const auto& kv : ev.parents) {
            if (!f2) oss << ",";
            f2 = false;
            oss << "\"" << escapeJson(kv.first) << "\":\"" << escapeJson(kv.second) << "\"";
        }
        oss << "},";

        oss << "\"priorityQueue\":[";
        for (size_t j = 0; j < ev.priorityQueue.size(); ++j) {
            if (j > 0) oss << ",";
            oss << "{\"id\":\"" << escapeJson(ev.priorityQueue[j].id) << "\",\"distance\":";
            writeNumberOrNull(oss, ev.priorityQueue[j].distance);
            oss << "}";
        }
        oss << "],";

        oss << "\"relaxedEdges\":[";
        for (size_t j = 0; j < ev.relaxedEdges.size(); ++j) {
            if (j > 0) oss << ",";
            oss << "{\"from\":\"" << escapeJson(ev.relaxedEdges[j].first)
                << "\",\"to\":\"" << escapeJson(ev.relaxedEdges[j].second) << "\"}";
        }
        oss << "],";

        oss << "\"description\":\"" << escapeJson(ev.description) << "\"";
        oss << "}";
    }
    oss << "]";

    oss << "}";
    return oss.str();
}

} // namespace routewise
