import { useCallback, useState } from 'react';
import {
  useNodesState,
  useEdgesState,
  addEdge,
  type Connection,
  type Node,
  type Edge,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import type { NodeType, WorkflowNodeData } from '../types';
import { simulateWorkflow, exportWorkflow } from '../api/mockApi';
import type { SimulationResult } from '../types';

function getDefaultData(type: NodeType): WorkflowNodeData {
  switch (type) {
    case 'start':
      return { type: 'start', title: 'Start', metadata: [] };
    case 'task':
      return { type: 'task', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] };
    case 'approval':
      return { type: 'approval', title: 'Approval', approverRole: 'Manager', autoApproveThreshold: 80 };
    case 'automation':
      return { type: 'automation', title: 'Automation', actionId: '', actionParams: {} };
    case 'end':
      return { type: 'end', endMessage: 'Workflow completed.', summaryFlag: true };
  }
}

export function useWorkflow() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [simResult, setSimResult] = useState<SimulationResult | null>(null);
  const [simLoading, setSimLoading] = useState(false);
  const [showSim, setShowSim] = useState(false);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const addNode = useCallback((type: NodeType, position?: { x: number; y: number }) => {
    const id = uuidv4();
    const pos = position ?? {
      x: 250 + Math.random() * 200,
      y: 100 + Math.random() * 200,
    };
    const newNode: Node = {
      id,
      type,
      position: pos,
      data: getDefaultData(type) as Record<string, unknown>,
    };
    setNodes((nds) => [...nds, newNode]);
    setSelectedNodeId(id);
  }, [setNodes]);

  const updateNodeData = useCallback((id: string, data: Partial<WorkflowNodeData>) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      )
    );
  }, [setNodes]);

  const deleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== id));
    setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    setSelectedNodeId((prev) => (prev === id ? null : prev));
  }, [setNodes, setEdges]);

  const deleteEdge = useCallback((id: string) => {
    setEdges((eds) => eds.filter((e) => e.id !== id));
  }, [setEdges]);

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            animated: true,
            style: { stroke: '#6366f1', strokeWidth: 2 },
          },
          eds
        )
      ),
    [setEdges]
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const runSimulation = useCallback(async () => {
    setSimLoading(true);
    setShowSim(true);
    setSimResult(null);
    try {
      const result = await simulateWorkflow(nodes, edges);
      setSimResult(result);
    } finally {
      setSimLoading(false);
    }
  }, [nodes, edges]);

  const handleExport = useCallback(async () => {
    const json = await exportWorkflow(nodes, edges);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workflow.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [nodes, edges]);

  const handleImport = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.nodes && json.edges) {
          setNodes(json.nodes);
          setEdges(json.edges);
        }
      } catch {
        alert('Invalid workflow JSON file.');
      }
    };
    reader.readAsText(file);
  }, [setNodes, setEdges]);

  const clearCanvas = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setSimResult(null);
  }, [setNodes, setEdges]);

  return {
    nodes,
    edges,
    selectedNode,
    selectedNodeId,
    simResult,
    simLoading,
    showSim,
    setShowSim,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onNodeClick,
    onPaneClick,
    addNode,
    updateNodeData,
    deleteNode,
    deleteEdge,
    runSimulation,
    handleExport,
    handleImport,
    clearCanvas,
  };
}
