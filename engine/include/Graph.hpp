#pragma once

#include <string>
#include <vector>
#include <unordered_map>

namespace routewise {

struct Edge {
    std::string to;
    double weight;
};

class Graph {
public:
    explicit Graph(bool directed = false);

    void clear();
    void setDirected(bool directed);
    bool isDirected() const;

    bool addVertex(const std::string& id);
    bool removeVertex(const std::string& id);
    bool hasVertex(const std::string& id) const;

    bool addEdge(const std::string& from, const std::string& to, double weight);
    bool removeEdge(const std::string& from, const std::string& to);
    bool updateEdgeWeight(const std::string& from, const std::string& to, double weight);
    bool hasEdge(const std::string& from, const std::string& to) const;

    std::vector<std::string> getVertices() const;
    const std::vector<Edge>& getNeighbors(const std::string& id) const;

    size_t vertexCount() const;
    size_t edgeCount() const;
    bool hasNegativeWeights() const;

private:
    bool directed_;
    std::vector<std::string> vertexOrder_;
    std::unordered_map<std::string, std::vector<Edge>> adj_;

    bool removeDirectedEdge(const std::string& from, const std::string& to);
    bool updateDirectedEdgeWeight(const std::string& from, const std::string& to, double weight);
};

} // namespace routewise
