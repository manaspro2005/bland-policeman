"use client";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Trash2Icon } from "lucide-react";

const NODE_COLORS = {
  start: "bg-green-500",
  http: "bg-blue-500",
  function: "bg-purple-500",
  delay: "bg-yellow-500",
  database: "bg-orange-500",
  webhook: "bg-pink-500",
};

function getNodeColor(type) {
  return NODE_COLORS[type] || "bg-gray-400";
}

export default function WorkflowCanvas({
  nodes,
  edges,
  onNodeDrag,
  onAddEdge,
  onDeleteEdge,
  onSelectNode,
  selectedNode,
  onDeleteNode,
}) {
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connecting, setConnecting] = useState(null); // node id
  const svgRef = useRef(null);

  // Canvas size
  const width = 1200;
  const height = 700;

  const handleMouseDown = (e, node) => {
    e.stopPropagation();
    setDragging(node.id);
    setDragOffset({
      x: e.clientX - node.x,
      y: e.clientY - node.y,
    });
  };

  const handleMouseMove = (e) => {
    if (dragging) {
      const node = nodes.find((n) => n.id === dragging);
      if (!node) return;
      const x = e.clientX - dragOffset.x;
      const y = e.clientY - dragOffset.y;
      onNodeDrag(dragging, x, y);
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  const handleCanvasClick = () => {
    onSelectNode(null);
  };

  // Edge creation
  const handleEdgeStart = (e, nodeId) => {
    e.stopPropagation();
    setConnecting(nodeId);
  };

  const handleEdgeEnd = (e, nodeId) => {
    e.stopPropagation();
    if (connecting && connecting !== nodeId) {
      onAddEdge(connecting, nodeId);
    }
    setConnecting(null);
  };

  // Edge deletion
  const handleEdgeClick = (e, edgeId) => {
    e.stopPropagation();
    onDeleteEdge(edgeId);
  };

  // Node selection
  const handleNodeClick = (e, nodeId) => {
    e.stopPropagation();
    onSelectNode(nodeId);
  };

  return (
    <div
      className="w-full h-full overflow-auto relative bg-gradient-to-br from-muted to-background"
      style={{ minHeight: height, minWidth: width }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onClick={handleCanvasClick}
    >
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="absolute top-0 left-0 z-0"
        style={{ pointerEvents: "none" }}
      >
        {/* Edges */}
        {edges.map((edge) => {
          const from = nodes.find((n) => n.id === edge.from);
          const to = nodes.find((n) => n.id === edge.to);
          if (!from || !to) return null;
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const mx = from.x + dx / 2;
          const my = from.y + dy / 2;
          return (
            <g key={edge.id}>
              <path
                d={`M${from.x + 80} ${from.y + 30} C${mx} ${from.y + 30}, ${mx} ${to.y + 30}, ${to.x} ${to.y + 30}`}
                stroke="#8884"
                strokeWidth={3}
                fill="none"
                markerEnd="url(#arrowhead)"
                style={{ pointerEvents: "auto", cursor: "pointer" }}
                onClick={(e) => handleEdgeClick(e, edge.id)}
              />
              {/* Edge delete button */}
              <foreignObject
                x={mx - 12}
                y={my + 10}
                width={24}
                height={24}
                style={{ pointerEvents: "auto" }}
              >
                <button
                  className="rounded-full bg-background border shadow hover:bg-destructive hover:text-destructive-foreground transition-colors w-6 h-6 flex items-center justify-center text-xs"
                  onClick={(e) => handleEdgeClick(e, edge.id)}
                  aria-label="Delete edge"
                >
                  <Trash2Icon className="w-3 h-3" />
                </button>
              </foreignObject>
            </g>
          );
        })}
        {/* Arrowhead marker */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="10"
            refY="3.5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#888" />
          </marker>
        </defs>
      </svg>
      {/* Nodes */}
      {nodes.map((node) => (
        <div
          key={node.id}
          className={cn(
            "absolute z-10 cursor-pointer select-none group",
            selectedNode === node.id
              ? "ring-2 ring-primary shadow-lg"
              : "shadow-md hover:ring-2 hover:ring-muted-foreground/40"
          )}
          style={{ left: node.x, top: node.y, width: 160, height: 60 }}
          onMouseDown={(e) => handleMouseDown(e, node)}
          onClick={(e) => handleNodeClick(e, node.id)}
        >
          <div
            className={cn(
              "rounded-lg h-full w-full flex items-center px-4 gap-3 border border-border transition-colors",
              getNodeColor(node.type),
              "text-white"
            )}
          >
            <div className="flex-1 font-semibold truncate">{node.label}</div>
            {/* Output handle */}
            <div
              className="w-3 h-3 rounded-full bg-white border-2 border-background cursor-crosshair ml-2"
              onMouseDown={(e) => handleEdgeStart(e, node.id)}
              title="Drag to connect"
            />
            {/* Input handle */}
            <div
              className="w-3 h-3 rounded-full bg-white border-2 border-background cursor-pointer ml-1"
              onMouseUp={(e) => handleEdgeEnd(e, node.id)}
              title="Drop to connect"
            />
          </div>
        </div>
      ))}
      {/* Drag overlay */}
      {dragging && (
        <div className="fixed inset-0 z-40 cursor-grabbing" style={{ pointerEvents: "none" }} />
      )}
    </div>
  );
}
