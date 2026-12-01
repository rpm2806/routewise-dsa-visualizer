#include "Graph.hpp"
#include <algorithm>
#include <cmath>

namespace routewise {

namespace {
const std::vector<Edge> EMPTY_EDGES;
}

Graph::Graph(bool directed) : directed_(directed) {}

void Graph::clear() {
    vertexOrder_.clear();
    adj_.clear();
}

void Graph::setDirected(bool directed) {
    directed_ = directed;
}

bool Graph::isDirected() const {
    return directed_;
}

bool Graph::addVertex(const std::string& id) {
    if (id.empty() || adj_.find(id) != adj_.end()) {
        return false;
    }
    vertexOrder_.push_back(id);
    adj_[id] = {};
    return true;
}

bool Graph::removeVertex(const std::string& id) {
    auto it = adj_.find(id);
    if (it == adj_.end()) {
        return false;
    }
    adj_.erase(it);
    vertexOrder_.erase(
        std::remove(vertexOrder_.begin(), vertexOrder_.end(), id),
        vertexOrder_.end()
    );

    for (auto& pair : adj_) {
        auto& edges = pair.second;
        edges.erase(
            std::remove_if(edges.begin(), edges.end(),
                [&id](const Edge& e) { return e.to == id; }),
            edges.end()
        );
    }
    return true;
}

bool Graph::hasVertex(const std::string& id) const {
    return adj_.find(id) != adj_.end();
}

bool Graph::hasEdge(const std::string& from, const std::string& to) const {
    auto it = adj_.find(from);
    if (it == adj_.end()) return false;
    for (const auto& e : it->second) {
        if (e.to == to) return true;
    }
    return false;
}

bool Graph::addEdge(const std::string& from, const std::string& to, double weight) {
    if (!hasVertex(from) || !hasVertex(to)) {
        return false;
    }
    if (std::isnan(weight) || std::isinf(weight)) {
        return false;
    }
    if (hasEdge(from, to)) {
        return false;
    }

    adj_[from].push_back(Edge{to, weight});
    if (!directed_ && from != to) {
        if (!hasEdge(to, from)) {
            adj_[to].push_back(Edge{from, weight});
        }
    }
    return true;
}

bool Graph::removeDirectedEdge(const std::string& from, const std::string& to) {
    auto it = adj_.find(from);
    if (it == adj_.end()) return false;
    auto& edges = it->second;
    auto oldSize = edges.size();
    edges.erase(
        std::remove_if(edges.begin(), edges.end(),
            [&to](const Edge& e) { return e.to == to; }),
        edges.end()
    );
    return edges.size() < oldSize;
}

bool Graph::removeEdge(const std::string& from, const std::string& to) {
    if (!hasVertex(from) || !hasVertex(to)) {
        return false;
    }
    bool removed = removeDirectedEdge(from, to);
    if (!directed_ && from != to) {
        removed = removeDirectedEdge(to, from) || removed;
    }
    return removed;
}

bool Graph::updateDirectedEdgeWeight(const std::string& from, const std::string& to, double weight) {
    auto it = adj_.find(from);
    if (it == adj_.end()) return false;
    for (auto& e : it->second) {
        if (e.to == to) {
            e.weight = weight;
            return true;
        }
    }
    return false;
}

bool Graph::updateEdgeWeight(const std::string& from, const std::string& to, double weight) {
    if (!hasVertex(from) || !hasVertex(to)) {
        return false;
    }
    if (std::isnan(weight) || std::isinf(weight)) {
        return false;
    }
    bool updated = updateDirectedEdgeWeight(from, to, weight);
    if (!directed_ && from != to) {
        updated = updateDirectedEdgeWeight(to, from, weight) || updated;
    }
    return updated;
}

std::vector<std::string> Graph::getVertices() const {
    return vertexOrder_;
}

const std::vector<Edge>& Graph::getNeighbors(const std::string& id) const {
    auto it = adj_.find(id);
    if (it == adj_.end()) {
        return EMPTY_EDGES;
    }
    return it->second;
}

size_t Graph::vertexCount() const {
    return vertexOrder_.size();
}

size_t Graph::edgeCount() const {
    size_t count = 0;
    for (const auto& pair : adj_) {
        count += pair.second.size();
    }
    if (!directed_) {
        // Self-loops are stored once, other edges twice
        size_t selfLoops = 0;
        for (const auto& pair : adj_) {
            for (const auto& e : pair.second) {
                if (e.to == pair.first) selfLoops++;
            }
        }
        return (count - selfLoops) / 2 + selfLoops;
    }
    return count;
}

bool Graph::hasNegativeWeights() const {
    for (const auto& pair : adj_) {
        for (const auto& e : pair.second) {
            if (e.weight < 0.0) {
                return true;
            }
        }
    }
    return false;
}

} // namespace routewise
