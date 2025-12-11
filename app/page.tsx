"use client";
import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { SunIcon, MoonIcon, PlayIcon, SaveIcon, PlusIcon, Trash2Icon } from "lucide-react";
import WorkflowCanvas from "./WorkflowCanvas";
import NodeSidebar from "./NodeSidebar";

export default function Page() {
  const [theme, setTheme] = useState("light");
  const [nodes, setNodes] = useState([
    { id: "1", type: "start", x: 120, y: 200, label: "Start" },
    { id: "2", type: "http", x: 320, y: 200, label: "HTTP Request" },
  ]);
  const [edges, setEdges] = useState([
    { id: "e1-2", from: "1", to: "2" },
  ]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleAddNode = (type) => {
    const id = (nodes.length + 1).toString();
    setNodes([
      ...nodes,
      {
        id,
        type,
        x: 200 + nodes.length * 60,
        y: 200 + nodes.length * 30,
        label: type.charAt(0).toUpperCase() + type.slice(1),
      },
    ]);
    setSidebarOpen(false);
  };

  const handleDeleteNode = (id) => {
    setNodes(nodes.filter((n) => n.id !== id));
    setEdges(edges.filter((e) => e.from !== id && e.to !== id));
    setSelectedNode(null);
  };

  const handleAddEdge = (from, to) => {
    if (from === to || edges.some((e) => e.from === from && e.to === to)) return;
    setEdges([...edges, { id: `e${from}-${to}`, from, to }]);
  };

  const handleDeleteEdge = (id) => {
    setEdges(edges.filter((e) => e.id !== id));
  };

  const handleNodeDrag = (id, x, y) => {
    setNodes(nodes.map((n) => (n.id === id ? { ...n, x, y } : n)));
  };

  const handleSelectNode = (id) => {
    setSelectedNode(id);
  };

  const handleThemeToggle = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div className="flex flex-col min-h-screen bg-muted dark:bg-background transition-colors">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b bg-background/80 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg tracking-tight">n8n Clone</span>
          <Button variant="outline" size="icon" onClick={handleThemeToggle} aria-label="Toggle theme">
            {theme === "light" ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Save">
            <SaveIcon className="w-5 h-5" />
          </Button>
          <Button variant="default" size="icon" aria-label="Run">
            <PlayIcon className="w-5 h-5" />
          </Button>
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Add node">
                <PlusIcon className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <NodeSidebar onAddNode={handleAddNode} />
            </SheetContent>
          </Sheet>
        </div>
      </header>
      {/* Main Content */}
      <main className="flex flex-1 overflow-hidden">
        <div className="flex-1 relative">
          <WorkflowCanvas
            nodes={nodes}
            edges={edges}
            onNodeDrag={handleNodeDrag}
            onAddEdge={handleAddEdge}
            onDeleteEdge={handleDeleteEdge}
            onSelectNode={handleSelectNode}
            selectedNode={selectedNode}
            onDeleteNode={handleDeleteNode}
          />
        </div>
        {/* Node Inspector */}
        <aside className="w-80 border-l bg-background p-4 hidden md:block">
          {selectedNode ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold">Node Details</span>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => handleDeleteNode(selectedNode)}
                  aria-label="Delete node"
                >
                  <Trash2Icon className="w-4 h-4" />
                </Button>
              </div>
              <Input
                value={nodes.find((n) => n.id === selectedNode)?.label || ""}
                onChange={(e) => {
                  setNodes(nodes.map((n) =>
                    n.id === selectedNode ? { ...n, label: e.target.value } : n
                  ));
                }}
                className="mb-2"
                placeholder="Node label"
              />
              <div className="text-xs text-muted-foreground">
                Type: {nodes.find((n) => n.id === selectedNode)?.type}
              </div>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">Select a node to edit its details.</div>
          )}
        </aside>
      </main>
      {/* Footer */}
      <footer className="px-6 py-2 border-t text-xs text-muted-foreground bg-background/80 backdrop-blur">
        <span>n8n Clone &copy; {new Date().getFullYear()} &mdash; Built with Shadcn UI & Tailwind CSS</span>
      </footer>
    </div>
  );
}
