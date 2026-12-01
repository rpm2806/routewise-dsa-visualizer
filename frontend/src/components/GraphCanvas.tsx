import React, { useMemo, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Plus, MousePointer, Share2 } from 'lucide-react';
import type {
  EditorMode,
  ExecutionEvent,
  GraphData,
  GraphEdge,
  GraphNode,
} from '../types/graph';

interface GraphCanvasProps {
  graph: GraphData;
  source: string;
  destination: string;
  editorMode: EditorMode;
  onEditorModeChange?: (mode: EditorMode) => void;
  selectedNodeId: string | null;
  selectedEdgeId: string | null;
  pendingEdgeFrom: string | null;
  currentEvent: ExecutionEvent | null;
  finalPath: string[];
  isCompleteStep: boolean;
  onSelectNode: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
  onCanvasAddNode: (x: number, y: number) => void;
  onNodeMove: (id: string, x: number, y: number) => void;
  onEdgeClickNode: (nodeId: string) => void;
  readOnly?: boolean;
}

const NODE_RADIUS = 22;

export const GraphCanvas: React.FC<GraphCanvasProps> = ({
  graph,
  source,
  destination,
  editorMode,
  onEditorModeChange,
  selectedNodeId,
  selectedEdgeId,
  pendingEdgeFrom,
  currentEvent,
  finalPath,
  isCompleteStep,
  onSelectNode,
  onSelectEdge,
  onCanvasAddNode,
  onNodeMove,
  onEdgeClickNode,
  readOnly = false,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [panning, setPanning] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number }>({
    x: 0,
    y: 0,
    panX: 0,
    panY: 0,
  });

  const nodeMap = useMemo(() => {
    const map = new Map<string, GraphNode>();
    for (const n of graph.nodes) map.set(n.id, n);
    return map;
  }, [graph.nodes]);

  const visitedSet = useMemo(
    () => new Set(currentEvent?.visitedNodes ?? []),
    [currentEvent]
  );

  const pathNodeSet = useMemo(
    () => (isCompleteStep ? new Set(finalPath) : new Set<string>()),
    [finalPath, isCompleteStep]
  );

  const pathEdgeSet = useMemo(() => {
    const set = new Set<string>();
    if (!isCompleteStep || finalPath.length < 2) return set;
    for (let i = 0; i < finalPath.length - 1; i++) {
      set.add(`${finalPath[i]}->${finalPath[i + 1]}`);
      if (!graph.directed) {
        set.add(`${finalPath[i + 1]}->${finalPath[i]}`);
      }
    }
    return set;
  }, [finalPath, isCompleteStep, graph.directed]);

  const relaxedEdgeSet = useMemo(() => {
    const set = new Set<string>();
    if (!currentEvent) return set;
    for (const e of currentEvent.relaxedEdges) {
      set.add(`${e.from}->${e.to}`);
      if (!graph.directed) {
        set.add(`${e.to}->${e.from}`);
      }
    }
    return set;
  }, [currentEvent, graph.directed]);

  const bidirectionalPairs = useMemo(() => {
    const pairs = new Set<string>();
    if (!graph.directed) return pairs;
    const edgeKeys = new Set(graph.edges.map((e) => `${e.from}->${e.to}`));
    for (const e of graph.edges) {
      if (edgeKeys.has(`${e.to}->${e.from}`)) {
        pairs.add(`${e.from}->${e.to}`);
      }
    }
    return pairs;
  }, [graph.edges, graph.directed]);

  const screenToWorld = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round((clientX - rect.left - pan.x) / zoom),
      y: Math.round((clientY - rect.top - pan.y) / zoom),
    };
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.target !== svgRef.current && (e.target as Element).getAttribute('data-bg') !== 'true') {
      return;
    }

    if (!readOnly && editorMode === 'add-node') {
      const { x, y } = screenToWorld(e.clientX, e.clientY);
      onCanvasAddNode(x, y);
      return;
    }

    onSelectNode(null);
    onSelectEdge(null);
    setPanning(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingNodeId && !readOnly) {
      const { x, y } = screenToWorld(e.clientX, e.clientY);
      onNodeMove(draggingNodeId, x, y);
      return;
    }
    if (panning) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;
      setPan({
        x: dragStartRef.current.panX + dx,
        y: dragStartRef.current.panY + dy,
      });
    }
  };

  const handleSvgPointerUp = () => {
    setDraggingNodeId(null);
    setPanning(false);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom((z) => Math.min(2.4, Math.max(0.45, Number((z * factor).toFixed(2)))));
  };

  const getNodeVisualState = (id: string) => {
    const isCurrent = currentEvent?.currentNode === id;
    const isPath = pathNodeSet.has(id);
    const isVisited = visitedSet.has(id);
    const isSource = source === id;
    const isDest = destination === id;
    const isSelected = selectedNodeId === id || pendingEdgeFrom === id;

    let fill = '#111827';
    let stroke = '#334155';
    let textFill = '#e2e8f0';
    let ringStroke: string | null = null;

    if (isPath) {
      fill = '#064e3b';
      stroke = '#10b981';
      textFill = '#ecfdf5';
    } else if (isCurrent) {
      fill = '#451a03';
      stroke = '#f59e0b';
      textFill = '#fef3c7';
    } else if (isVisited) {
      fill = '#1e1b4b';
      stroke = '#6366f1';
      textFill = '#e0e7ff';
    }

    if (isSource) {
      ringStroke = '#10b981';
    } else if (isDest) {
      ringStroke = '#f43f5e';
    }

    if (isSelected) {
      stroke = '#38bdf8';
    }

    return { fill, stroke, textFill, ringStroke, isCurrent, isSelected };
  };

  const getEdgeVisualState = (edge: GraphEdge) => {
    const key = `${edge.from}->${edge.to}`;
    const revKey = `${edge.to}->${edge.from}`;
    const isExamined =
      (currentEvent?.activeEdgeFrom === edge.from && currentEvent?.activeEdgeTo === edge.to) ||
      (!graph.directed &&
        currentEvent?.activeEdgeFrom === edge.to &&
        currentEvent?.activeEdgeTo === edge.from);
    const isPath = pathEdgeSet.has(key) || (!graph.directed && pathEdgeSet.has(revKey));
    const isRelaxed = relaxedEdgeSet.has(key) || (!graph.directed && relaxedEdgeSet.has(revKey));
    const isSelected = selectedEdgeId === edge.id;

    let stroke = '#334155';
    let strokeWidth = 2;
    let marker = graph.directed ? 'url(#arrow-normal)' : undefined;

    if (isPath) {
      stroke = '#10b981';
      strokeWidth = 3.5;
      marker = graph.directed ? 'url(#arrow-path)' : undefined;
    } else if (isExamined) {
      stroke = '#f59e0b';
      strokeWidth = 3;
      marker = graph.directed ? 'url(#arrow-active)' : undefined;
    } else if (isRelaxed) {
      stroke = '#6366f1';
      strokeWidth = 2.5;
      marker = graph.directed ? 'url(#arrow-relaxed)' : undefined;
    }

    if (isSelected) {
      stroke = '#38bdf8';
      strokeWidth = Math.max(strokeWidth, 3);
    }

    return { stroke, strokeWidth, marker, isPath, isExamined };
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="relative w-full h-full bg-[#070b12] overflow-hidden select-none">
      {/* Subtle dot grid background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage: 'radial-gradient(#334155 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Mode Switcher Toolbar (top-left) */}
      {!readOnly && onEditorModeChange && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-lg p-1 shadow-lg">
          <button
            type="button"
            onClick={() => onEditorModeChange('select')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              editorMode === 'select'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
            title="Select & drag nodes"
          >
            <MousePointer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Select</span>
          </button>
          <button
            type="button"
            onClick={() => onEditorModeChange('add-node')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              editorMode === 'add-node'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
            title="Click canvas to add a node"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Node</span>
          </button>
          <button
            type="button"
            onClick={() => onEditorModeChange('add-edge')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
              editorMode === 'add-edge'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
            title="Click two nodes to connect with an edge"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Edge</span>
          </button>
        </div>
      )}

      {/* Zoom Controls (top-right) */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-lg p-1 shadow-lg">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.15).toFixed(2))))}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors"
          aria-label="Zoom out"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="px-1.5 text-[11px] font-mono text-slate-400 min-w-[42px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2.4, Number((z + 0.15).toFixed(2))))}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors"
          aria-label="Zoom in"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={resetView}
          className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 transition-colors"
          aria-label="Reset zoom and pan"
          title="Reset view"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Empty State */}
      {graph.nodes.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
          <div className="rounded-xl border border-slate-800/80 bg-slate-900/70 px-5 py-4 max-w-sm">
            <p className="text-sm font-medium text-slate-200">Empty Graph Canvas</p>
            <p className="text-xs text-slate-400 mt-1">
              Switch to <span className="text-indigo-300 font-medium">Add Node</span> mode and click anywhere, or load a preset from the left sidebar.
            </p>
          </div>
        </div>
      )}

      {/* Legend (bottom-left) */}
      <div className="absolute bottom-3 left-3 z-10 hidden sm:flex flex-wrap items-center gap-3 bg-slate-900/85 backdrop-blur border border-slate-800/80 rounded-lg px-3 py-1.5 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-500 bg-slate-900" />
          Source
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border-2 border-rose-500 bg-slate-900" />
          Destination
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          Current
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
          Visited
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Shortest Path
        </span>
      </div>

      <svg
        ref={svgRef}
        data-bg="true"
        className={`w-full h-full ${
          editorMode === 'add-node' && !readOnly
            ? 'cursor-crosshair'
            : panning
            ? 'cursor-grabbing'
            : 'cursor-grab'
        }`}
        onPointerDown={handleSvgPointerDown}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerUp}
        onPointerLeave={handleSvgPointerUp}
        onWheel={handleWheel}
        aria-label="Interactive graph visualization canvas"
      >
        <defs>
          {[
            { id: 'arrow-normal', color: '#475569' },
            { id: 'arrow-active', color: '#f59e0b' },
            { id: 'arrow-relaxed', color: '#6366f1' },
            { id: 'arrow-path', color: '#10b981' },
          ].map((m) => (
            <marker
              key={m.id}
              id={m.id}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={m.color} />
            </marker>
          ))}
        </defs>

        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* Edges */}
          {graph.edges.map((edge) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);
            if (!fromNode || !toNode) return null;

            const dx = toNode.x - fromNode.x;
            const dy = toNode.y - fromNode.y;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;

            const isBidir = bidirectionalPairs.has(`${edge.from}->${edge.to}`);
            const curveOffset = isBidir ? 26 : 0;
            const nx = -uy;
            const ny = ux;

            const startX = fromNode.x + ux * (NODE_RADIUS + 2);
            const startY = fromNode.y + uy * (NODE_RADIUS + 2);
            const endX = toNode.x - ux * (NODE_RADIUS + (graph.directed ? 7 : 2));
            const endY = toNode.y - uy * (NODE_RADIUS + (graph.directed ? 7 : 2));

            const midX = (startX + endX) / 2 + nx * curveOffset;
            const midY = (startY + endY) / 2 + ny * curveOffset;

            const d = isBidir
              ? `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`
              : `M ${startX} ${startY} L ${endX} ${endY}`;

            const labelX = isBidir ? (startX + 2 * midX + endX) / 4 : (startX + endX) / 2;
            const labelY = isBidir ? (startY + 2 * midY + endY) / 4 : (startY + endY) / 2;

            const visual = getEdgeVisualState(edge);

            return (
              <g
                key={edge.id}
                className={!readOnly ? 'cursor-pointer' : undefined}
                onClick={(ev) => {
                  ev.stopPropagation();
                  if (!readOnly) onSelectEdge(edge.id);
                }}
              >
                {/* Invisible wider hit target */}
                <path d={d} fill="none" stroke="transparent" strokeWidth={14} />
                <path
                  d={d}
                  fill="none"
                  stroke={visual.stroke}
                  strokeWidth={visual.strokeWidth}
                  strokeLinecap="round"
                  markerEnd={visual.marker}
                  className="transition-colors duration-150"
                />
                <g transform={`translate(${labelX}, ${labelY})`}>
                  <rect
                    x={-15}
                    y={-10}
                    width={30}
                    height={20}
                    rx={5}
                    fill="#0b101b"
                    stroke={
                      visual.isPath
                        ? '#10b981'
                        : visual.isExamined
                        ? '#f59e0b'
                        : selectedEdgeId === edge.id
                        ? '#38bdf8'
                        : '#1e293b'
                    }
                    strokeWidth={1.25}
                  />
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-mono text-[11px] font-medium"
                    fill={
                      edge.weight < 0
                        ? '#fb7185'
                        : visual.isPath
                        ? '#34d399'
                        : '#cbd5e1'
                    }
                  >
                    {edge.weight}
                  </text>
                </g>
              </g>
            );
          })}

          {/* Nodes */}
          {graph.nodes.map((node) => {
            const visual = getNodeVisualState(node.id);
            const distVal = currentEvent?.distances?.[node.id];
            const distLabel =
              distVal === undefined
                ? null
                : distVal === null
                ? '∞'
                : Number.isInteger(distVal)
                ? String(distVal)
                : distVal.toFixed(1);

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className={!readOnly ? 'cursor-pointer' : undefined}
                onPointerDown={(ev) => {
                  ev.stopPropagation();
                  if (readOnly) return;
                  if (editorMode === 'add-edge') {
                    onEdgeClickNode(node.id);
                    return;
                  }
                  onSelectNode(node.id);
                  setDraggingNodeId(node.id);
                }}
              >
                {/* Outer source/destination ring */}
                {visual.ringStroke && (
                  <circle
                    r={NODE_RADIUS + 5}
                    fill="none"
                    stroke={visual.ringStroke}
                    strokeWidth={2}
                    strokeDasharray="4 2"
                  />
                )}
                {/* Active pulse ring */}
                {visual.isCurrent && (
                  <circle
                    r={NODE_RADIUS + 8}
                    fill="none"
                    stroke="#f59e0b"
                    strokeOpacity={0.4}
                    strokeWidth={2}
                  />
                )}
                <circle
                  r={NODE_RADIUS}
                  fill={visual.fill}
                  stroke={visual.stroke}
                  strokeWidth={2.25}
                  className="transition-colors duration-150"
                />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={visual.textFill}
                  className="text-xs font-semibold pointer-events-none"
                >
                  {node.label}
                </text>

                {/* Tentative distance badge */}
                {distLabel !== null && (
                  <g transform={`translate(0, ${NODE_RADIUS + 14})`}>
                    <rect
                      x={-20}
                      y={-9}
                      width={40}
                      height={18}
                      rx={4}
                      fill="#0f172a"
                      stroke="#1e293b"
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill={distLabel === '∞' ? '#64748b' : '#93c5fd'}
                      className="font-mono text-[10px] pointer-events-none"
                    >
                      d={distLabel}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};
