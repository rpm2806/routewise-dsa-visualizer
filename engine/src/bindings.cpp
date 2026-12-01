#ifdef __EMSCRIPTEN__
#include <emscripten/bind.h>
#endif

#include "Graph.hpp"
#include "Algorithms.hpp"
#include <string>

namespace routewise {

class GraphEngine {
public:
    GraphEngine() : graph_(false) {}

    void clear() {
        graph_.clear();
    }

    void setDirected(bool directed) {
        graph_.setDirected(directed);
    }

    bool isDirected() const {
        return graph_.isDirected();
    }

    bool addVertex(const std::string& id) {
        return graph_.addVertex(id);
    }

    bool removeVertex(const std::string& id) {
        return graph_.removeVertex(id);
    }

    bool addEdge(const std::string& from, const std::string& to, double weight) {
        return graph_.addEdge(from, to, weight);
    }

    bool removeEdge(const std::string& from, const std::string& to) {
        return graph_.removeEdge(from, to);
    }

    bool updateEdgeWeight(const std::string& from, const std::string& to, double weight) {
        return graph_.updateEdgeWeight(from, to, weight);
    }

    int vertexCount() const {
        return static_cast<int>(graph_.vertexCount());
    }

    int edgeCount() const {
        return static_cast<int>(graph_.edgeCount());
    }

    std::string runBFS(const std::string& source, const std::string& destination) const {
        return Algorithms::runBFS(graph_, source, destination).toJson();
    }

    std::string runDijkstra(const std::string& source, const std::string& destination) const {
        return Algorithms::runDijkstra(graph_, source, destination).toJson();
    }

    std::string runBellmanFord(const std::string& source, const std::string& destination) const {
        return Algorithms::runBellmanFord(graph_, source, destination).toJson();
    }

private:
    Graph graph_;
};

} // namespace routewise

#ifdef __EMSCRIPTEN__
EMSCRIPTEN_BINDINGS(routewise_engine) {
    emscripten::class_<routewise::GraphEngine>("GraphEngine")
        .constructor<>()
        .function("clear", &routewise::GraphEngine::clear)
        .function("setDirected", &routewise::GraphEngine::setDirected)
        .function("isDirected", &routewise::GraphEngine::isDirected)
        .function("addVertex", &routewise::GraphEngine::addVertex)
        .function("removeVertex", &routewise::GraphEngine::removeVertex)
        .function("addEdge", &routewise::GraphEngine::addEdge)
        .function("removeEdge", &routewise::GraphEngine::removeEdge)
        .function("updateEdgeWeight", &routewise::GraphEngine::updateEdgeWeight)
        .function("vertexCount", &routewise::GraphEngine::vertexCount)
        .function("edgeCount", &routewise::GraphEngine::edgeCount)
        .function("runBFS", &routewise::GraphEngine::runBFS)
        .function("runDijkstra", &routewise::GraphEngine::runDijkstra)
        .function("runBellmanFord", &routewise::GraphEngine::runBellmanFord);
}
#endif
