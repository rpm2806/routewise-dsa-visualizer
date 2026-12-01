cmake_minimum_required(VERSION 3.16)
project(routewise_engine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(routewise_core STATIC
    src/Graph.cpp
    src/AlgorithmsCommon.cpp
    src/BFS.cpp
    src/Dijkstra.cpp
    src/BellmanFord.cpp
)

target_include_directories(routewise_core PUBLIC ${CMAKE_CURRENT_SOURCE_DIR}/include)

if(EMSCRIPTEN)
    add_executable(routewise_wasm src/bindings.cpp)
    target_link_libraries(routewise_wasm PRIVATE routewise_core)
    set_target_properties(routewise_wasm PROPERTIES
        OUTPUT_NAME "routewise"
        SUFFIX ".js"
    )
    target_link_options(routewise_wasm PRIVATE
        "--bind"
        "-sMODULARIZE=1"
        "-sEXPORT_ES6=1"
        "-sEXPORT_NAME=createRouteWiseModule"
        "-sALLOW_MEMORY_GROWTH=1"
        "-sENVIRONMENT=web,worker"
        "-O3"
    )
else()
    enable_testing()
    add_executable(routewise_tests tests/test_engine.cpp)
    target_link_libraries(routewise_tests PRIVATE routewise_core)
    add_test(NAME RouteWiseEngineTests COMMAND routewise_tests)
endif()
