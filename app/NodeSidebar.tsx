"use client";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ZapIcon, GlobeIcon, DatabaseIcon, ClockIcon, Code2Icon } from "lucide-react";

const NODE_TYPES = [
  { type: "http", label: "HTTP Request", icon: GlobeIcon },
  { type: "function", label: "Function", icon: Code2Icon },
  { type: "delay", label: "Delay", icon: ClockIcon },
  { type: "database", label: "Database", icon: DatabaseIcon },
  { type: "webhook", label: "Webhook", icon: ZapIcon },
];

export default function NodeSidebar({ onAddNode }) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <span className="font-semibold text-lg">Add Node</span>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {NODE_TYPES.map((node) => (
            <Button
              key={node.type}
              variant="outline"
              className="w-full flex items-center gap-2 justify-start"
              onClick={() => onAddNode(node.type)}
            >
              <node.icon className="w-4 h-4" />
              {node.label}
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
