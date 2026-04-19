import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { StartNodeData } from '../../types';

export function StartNode({ data, selected }: NodeProps) {
  const d = data as unknown as StartNodeData;
  return (
    <div className={`workflow-node start-node ${selected ? 'selected' : ''}`}>
      <div className="node-icon">▶</div>
      <div className="node-content">
        <div className="node-label">START</div>
        <div className="node-title">{d.title || 'Start'}</div>
        {d.metadata && d.metadata.length > 0 && (
          <div className="node-meta">{d.metadata.length} metadata</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="node-handle" />
    </div>
  );
}
