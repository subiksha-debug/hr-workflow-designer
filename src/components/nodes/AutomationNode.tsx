import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { AutomationNodeData } from '../../types';

export function AutomationNode({ data, selected }: NodeProps) {
  const d = data as unknown as AutomationNodeData;
  return (
    <div className={`workflow-node automation-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle" />
      <div className="node-icon">⚙️</div>
      <div className="node-content">
        <div className="node-label">AUTOMATION</div>
        <div className="node-title">{d.title || 'Automation'}</div>
        {d.actionId && <div className="node-meta">⚡ {d.actionId}</div>}
      </div>
      <Handle type="source" position={Position.Bottom} className="node-handle" />
    </div>
  );
}
