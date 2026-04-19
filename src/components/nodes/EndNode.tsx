import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { EndNodeData } from '../../types';

export function EndNode({ data, selected }: NodeProps) {
  const d = data as unknown as EndNodeData;
  return (
    <div className={`workflow-node end-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle" />
      <div className="node-icon">🏁</div>
      <div className="node-content">
        <div className="node-label">END</div>
        <div className="node-title">{d.endMessage || 'End'}</div>
        {d.summaryFlag && <div className="node-meta">📊 Summary enabled</div>}
      </div>
    </div>
  );
}
