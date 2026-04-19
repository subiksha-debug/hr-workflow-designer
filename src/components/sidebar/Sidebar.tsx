import type { NodeType } from '../../types';

interface SidebarProps {
  onAddNode: (type: NodeType) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onClear: () => void;
  nodeCount: number;
}

const NODE_TYPES: { type: NodeType; label: string; icon: string; desc: string; color: string }[] = [
  { type: 'start', label: 'Start', icon: '▶', desc: 'Workflow entry point', color: '#6366f1' },
  { type: 'task', label: 'Task', icon: '📋', desc: 'Human task step', color: '#0ea5e9' },
  { type: 'approval', label: 'Approval', icon: '✅', desc: 'Manager approval gate', color: '#f59e0b' },
  { type: 'automation', label: 'Automation', icon: '⚙️', desc: 'System-triggered action', color: '#8b5cf6' },
  { type: 'end', label: 'End', icon: '🏁', desc: 'Workflow completion', color: '#ef4444' },
];

export function Sidebar({ onAddNode, onExport, onImport, onClear, nodeCount }: SidebarProps) {
  const handleImportClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) onImport(file);
    };
    input.click();
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">HR Flow</span>
        </div>
        <div className="sidebar-subtitle">Workflow Designer</div>
      </div>

      <div className="sidebar-section">
        <div className="section-label">ADD NODES</div>
        <div className="node-list">
          {NODE_TYPES.map(({ type, label, icon, desc, color }) => (
            <button
              key={type}
              className="node-btn"
              onClick={() => onAddNode(type)}
              style={{ '--node-color': color } as React.CSSProperties}
            >
              <span className="node-btn-icon">{icon}</span>
              <div className="node-btn-info">
                <span className="node-btn-label">{label}</span>
                <span className="node-btn-desc">{desc}</span>
              </div>
              <span className="node-btn-add">+</span>
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <div className="section-label">ACTIONS</div>
        <div className="action-btns">
          <button className="action-btn" onClick={onExport} disabled={nodeCount === 0}>
            <span>⬇</span> Export JSON
          </button>
          <button className="action-btn" onClick={handleImportClick}>
            <span>⬆</span> Import JSON
          </button>
          <button className="action-btn danger" onClick={onClear} disabled={nodeCount === 0}>
            <span>✕</span> Clear Canvas
          </button>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="stats">
          <span>{nodeCount} node{nodeCount !== 1 ? 's' : ''} on canvas</span>
        </div>
      </div>
    </aside>
  );
}
