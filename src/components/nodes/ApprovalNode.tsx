import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ApprovalNodeData } from '../../types';

export function ApprovalNode({ data, selected }: NodeProps) {
  const d = data as unknown as ApprovalNodeData;
  return (
    <div className={`workflow-node approval-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} className="node-handle" />
      <div className="node-icon">✅</div>
      <div className="node-content">
        <div className="node-label">APPROVAL</div>
        <div className="node-title">{d.title || 'Approval'}</div>
        {d.approverRole && <div className="node-meta">🎯 {d.approverRole}</div>}
      </div>
      <div className="approval-handles">
        <div className="approval-handle-label">
          <Handle type="source" position={Position.Bottom} id="yes" style={{ left: '30%' }} className="node-handle handle-yes" />
          <span style={{ position: 'absolute', bottom: -18, left: '22%', fontSize: 10, color: '#4ade80' }}>✓ Yes</span>
        </div>
        <div className="approval-handle-label">
          <Handle type="source" position={Position.Bottom} id="no" style={{ left: '70%' }} className="node-handle handle-no" />
          <span style={{ position: 'absolute', bottom: -18, left: '62%', fontSize: 10, color: '#f87171' }}>✕ No</span>
        </div>
      </div>
    </div>
  );
}
