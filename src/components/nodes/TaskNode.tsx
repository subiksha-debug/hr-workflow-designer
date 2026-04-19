import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { TaskNodeData } from '../../types';

export function TaskNode({ data, selected }: NodeProps) {
  const d = data as unknown as TaskNodeData;
  return (
    <div className={`workflow-node task-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle" />
      <div className="node-icon">📋</div>
      <div className="node-content">
        <div className="node-label">TASK</div>
        <div className="node-title">{d.title || 'New Task'}</div>
        {d.assignee && <div className="node-meta">👤 {d.assignee}</div>}
        {d.dueDate && <div className="node-meta">📅 {d.dueDate}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} className="node-handle" />
    </div>
  );
}
