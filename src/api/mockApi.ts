import type { AutomationAction, SimulationResult, SimulationStep } from '../types';
import type { Node, Edge } from '@xyflow/react';

// Simulated network delay
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

// GET /automations
export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return [
    { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
    { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
    { id: 'send_slack', label: 'Send Slack Message', params: ['channel', 'message'] },
    { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary'] },
    { id: 'update_hr_system', label: 'Update HR System', params: ['employeeId', 'field', 'value'] },
    { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'datetime', 'duration'] },
  ];
}

// POST /simulate
export async function simulateWorkflow(
  nodes: Node[],
  edges: Edge[]
): Promise<SimulationResult> {
  await delay(800);

  const errors: string[] = [];
  const steps: SimulationStep[] = [];

  // Validation
  const startNodes = nodes.filter((n) => n.type === 'start');
  const endNodes = nodes.filter((n) => n.type === 'end');

  if (startNodes.length === 0) {
    errors.push('Workflow must have a Start node.');
  }
  if (startNodes.length > 1) {
    errors.push('Workflow can only have one Start node.');
  }
  if (endNodes.length === 0) {
    errors.push('Workflow must have an End node.');
  }
  if (nodes.length < 2) {
    errors.push('Workflow must have at least 2 nodes.');
  }

  // Check for disconnected nodes
  const connectedNodeIds = new Set<string>();
  edges.forEach((e) => {
    connectedNodeIds.add(e.source);
    connectedNodeIds.add(e.target);
  });
  const disconnected = nodes.filter(
    (n) => !connectedNodeIds.has(n.id) && nodes.length > 1
  );
  if (disconnected.length > 0) {
    errors.push(
      `Disconnected nodes detected: ${disconnected.map((n) => (n.data as { title?: string; endMessage?: string }).title || n.type).join(', ')}`
    );
  }

  // Cycle detection using DFS
  const adjList: Record<string, string[]> = {};
  nodes.forEach((n) => (adjList[n.id] = []));
  edges.forEach((e) => {
    if (adjList[e.source]) adjList[e.source].push(e.target);
  });

  const visited = new Set<string>();
  const recStack = new Set<string>();
  let hasCycle = false;

  function dfs(nodeId: string): void {
    visited.add(nodeId);
    recStack.add(nodeId);
    for (const neighbor of adjList[nodeId] || []) {
      if (!visited.has(neighbor)) {
        dfs(neighbor);
      } else if (recStack.has(neighbor)) {
        hasCycle = true;
      }
    }
    recStack.delete(nodeId);
  }

  nodes.forEach((n) => {
    if (!visited.has(n.id)) dfs(n.id);
  });

  if (hasCycle) {
    errors.push('Cycle detected in workflow. Workflows must be acyclic (DAG).');
  }

  if (errors.length > 0) {
    return { success: false, steps: [], summary: 'Workflow validation failed.', errors };
  }

  // Topological traversal for simulation
  const inDegree: Record<string, number> = {};
  nodes.forEach((n) => (inDegree[n.id] = 0));
  edges.forEach((e) => (inDegree[e.target] = (inDegree[e.target] || 0) + 1));

  const queue = nodes.filter((n) => inDegree[n.id] === 0);
  const order: Node[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    for (const neighbor of adjList[node.id] || []) {
      inDegree[neighbor]--;
      if (inDegree[neighbor] === 0) {
        const neighborNode = nodes.find((n) => n.id === neighbor);
        if (neighborNode) queue.push(neighborNode);
      }
    }
  }

  // Generate simulation steps
  const now = new Date();
  order.forEach((node, idx) => {
    const data = node.data as Record<string, unknown>;
    const timestamp = new Date(now.getTime() + idx * 2000).toISOString();

    switch (node.type) {
      case 'start':
        steps.push({
          nodeId: node.id,
          nodeType: 'start',
          title: (data.title as string) || 'Start',
          status: 'success',
          message: `Workflow initiated: "${(data.title as string) || 'Workflow'}"`,
          timestamp,
        });
        break;
      case 'task':
        steps.push({
          nodeId: node.id,
          nodeType: 'task',
          title: (data.title as string) || 'Task',
          status: 'success',
          message: `Task assigned to ${(data.assignee as string) || 'unassigned'}${data.dueDate ? ` — due ${data.dueDate as string}` : ''}`,
          timestamp,
        });
        break;
      case 'approval':
        steps.push({
          nodeId: node.id,
          nodeType: 'approval',
          title: (data.title as string) || 'Approval',
          status: 'warning',
          message: `Awaiting approval from ${(data.approverRole as string) || 'approver'} (auto-approve at ${(data.autoApproveThreshold as number) || 0}%)`,
          timestamp,
        });
        break;
      case 'automation': {
        const actionLabel = (data.actionId as string) || 'action';
        steps.push({
          nodeId: node.id,
          nodeType: 'automation',
          title: (data.title as string) || 'Automation',
          status: 'success',
          message: `Executed automation: "${actionLabel}" with ${Object.keys((data.actionParams as object) || {}).length} parameter(s)`,
          timestamp,
        });
        break;
      }
      case 'end':
        steps.push({
          nodeId: node.id,
          nodeType: 'end',
          title: 'End',
          status: 'success',
          message: (data.endMessage as string) || 'Workflow completed successfully.',
          timestamp,
        });
        break;
    }
  });

  return {
    success: true,
    steps,
    summary: `Workflow executed successfully across ${steps.length} step(s).`,
    errors: [],
  };
}

// GET /workflow/export — returns serialized workflow JSON
export async function exportWorkflow(nodes: Node[], edges: Edge[]): Promise<string> {
  await delay(100);
  return JSON.stringify({ nodes, edges, exportedAt: new Date().toISOString() }, null, 2);
}
