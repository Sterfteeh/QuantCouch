"use client";

import {
  Background,
  Controls,
  Edge,
  Node,
  ReactFlow,
  useEdgesState,
  useNodesState
} from "@xyflow/react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import type { MindMapData, MindMapNode as ApiMindMapNode, MindMapNodeType } from "@/lib/types";

type FlowNodeData = {
  label: string;
  description?: string | null;
  backendType: MindMapNodeType;
};

type FlowNode = Node<FlowNodeData>;

function classForType(type: MindMapNodeType): string {
  if (type === "root") {
    return "border-2 border-blue-500 bg-blue-600 px-4 py-3 text-white shadow-lg shadow-blue-500/20";
  }
  if (type === "risk") {
    return "border border-amber-300 bg-amber-50 px-4 py-3 text-amber-900 shadow-sm";
  }
  if (type === "metric") {
    return "border border-violet-200 bg-violet-50 px-4 py-3 text-violet-900 shadow-sm";
  }
  if (type === "output") {
    return "border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-sm";
  }
  return "border border-slate-200 bg-white px-4 py-3 text-slate-900 shadow-sm";
}

function createFlowNodes(nodes: ApiMindMapNode[]): FlowNode[] {
  return nodes.map((node, index) => {
    const isRoot = node.type === "root";
    return {
      id: node.id,
      position: {
        x: isRoot ? 210 : 70 + (index % 2) * 280,
        y: isRoot ? 20 : 120 + Math.floor((index - 1) / 2) * 118
      },
      data: {
        label: node.label,
        description: node.description,
        backendType: node.type
      },
      className: `rounded-lg text-sm font-semibold ${classForType(node.type)}`
    };
  });
}

function createFlowEdges(mindmap: MindMapData): Edge[] {
  return mindmap.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    animated: true,
    style: { stroke: "#94a3b8", strokeWidth: 2 }
  }));
}

export function MindMap({ mindmap }: { mindmap: MindMapData }) {
  const initialNodes = useMemo(() => createFlowNodes(mindmap.nodes), [mindmap.nodes]);
  const initialEdges = useMemo(() => createFlowEdges(mindmap), [mindmap]);
  const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<ApiMindMapNode | null>(mindmap.nodes[0] ?? null);

  useEffect(() => {
    setNodes(createFlowNodes(mindmap.nodes));
    setEdges(createFlowEdges(mindmap));
    setSelectedNode(mindmap.nodes[0] ?? null);
  }, [mindmap, setEdges, setNodes]);

  return (
    <Card className="overflow-hidden">
      <CardHeader eyebrow="Mind Map" title="Workflow Mind Map" action={<Badge tone="blue">{mindmap.nodes.length} nodes</Badge>} />
      <CardBody className="space-y-4">
        <div className="h-[360px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={(_, node) => {
              const matched = mindmap.nodes.find((item) => item.id === node.id);
              setSelectedNode(matched ?? null);
            }}
            fitView
            fitViewOptions={{ padding: 0.18 }}
            nodesDraggable={false}
            nodesConnectable={false}
            panOnScroll
          >
            <Background color="#cbd5e1" gap={18} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
        {selectedNode ? (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-950">{selectedNode.label}</h3>
              <Badge tone={selectedNode.type === "risk" ? "orange" : selectedNode.type === "root" ? "blue" : "slate"}>
                {selectedNode.type}
              </Badge>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">{selectedNode.description ?? "No node detail yet."}</p>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
