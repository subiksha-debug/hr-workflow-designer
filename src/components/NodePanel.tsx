import { useEffect, useState } from 'react';
import type { Node } from '@xyflow/react';
import type {
  WorkflowNodeData,
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomationNodeData,
  EndNodeData,
  AutomationAction,
  KeyValuePair,
} from '../types';
import { getAutomations } from '../api/mockApi';

interface NodePanelProps {
  node: Node | null;
  onUpdate: (id: string, data: Partial<WorkflowNodeData>) => void;
  onDelete: (id: string) => void;
}

function KVEditor({
  pairs,
  onChange,
  label,
}: {
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
  label: string;
}) {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'key' | 'value', val: string) => {
    const next = [...pairs];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };

  return (
    <div className="kv-editor">
      <div className="kv-header">
        <span className="field-label">{label}</span>
        <button className="kv-add-btn" onClick={add}>+ Add</button>
      </div>
      {pairs.map((pair, i) => (
        <div key={i} className="kv-row">
          <input
            className="form-input kv-input"
            placeholder="Key"
            value={pair.key}
            onChange={(e) => update(i, 'key', e.target.value)}
          />
          <input
            className="form-input kv-input"
            placeholder="Value"
            value={pair.value}
            onChange={(e) => update(i, 'value', e.target.value)}
          />
          <button className="kv-remove-btn" onClick={() => remove(i)}>✕</button>
        </div>
      ))}
      {pairs.length === 0 && <div className="kv-empty">No entries</div>}
    </div>
  );
}

function StartForm({ data, onUpdate }: { data: StartNodeData; onUpdate: (d: Partial<StartNodeData>) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="field-label">Start Title *</label>
        <input className="form-input" value={data.title} onChange={(e) => onUpdate({ title: e.target.value })} placeholder="e.g. Employee Onboarding" />
      </div>
      <KVEditor pairs={data.metadata} onChange={(metadata) => onUpdate({ metadata })} label="Metadata" />
    </>
  );
}

function TaskForm({ data, onUpdate }: { data: TaskNodeData; onUpdate: (d: Partial<TaskNodeData>) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="field-label">Title *</label>
        <input className="form-input" value={data.title} onChange={(e) => onUpdate({ title: e.target.value })} placeholder="Task title" />
      </div>
      <div className="form-group">
        <label className="field-label">Description</label>
        <textarea className="form-input form-textarea" value={data.description} onChange={(e) => onUpdate({ description: e.target.value })} placeholder="Describe the task..." rows={3} />
      </div>
      <div className="form-group">
        <label className="field-label">Assignee</label>
        <input className="form-input" value={data.assignee} onChange={(e) => onUpdate({ assignee: e.target.value })} placeholder="e.g. HR Manager" />
      </div>
      <div className="form-group">
        <label className="field-label">Due Date</label>
        <input className="form-input" type="date" value={data.dueDate} onChange={(e) => onUpdate({ dueDate: e.target.value })} />
      </div>
      <KVEditor pairs={data.customFields} onChange={(customFields) => onUpdate({ customFields })} label="Custom Fields" />
    </>
  );
}

function ApprovalForm({ data, onUpdate }: { data: ApprovalNodeData; onUpdate: (d: Partial<ApprovalNodeData>) => void }) {
  const roles = ['Manager', 'HRBP', 'Director', 'VP', 'C-Suite'];
  return (
    <>
      <div className="form-group">
        <label className="field-label">Title *</label>
        <input className="form-input" value={data.title} onChange={(e) => onUpdate({ title: e.target.value })} placeholder="Approval step title" />
      </div>
      <div className="form-group">
        <label className="field-label">Approver Role</label>
        <select className="form-input form-select" value={data.approverRole} onChange={(e) => onUpdate({ approverRole: e.target.value })}>
          {roles.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label className="field-label">Auto-approve Threshold (%)</label>
        <input
          className="form-input"
          type="number"
          min={0}
          max={100}
          value={data.autoApproveThreshold}
          onChange={(e) => onUpdate({ autoApproveThreshold: Number(e.target.value) })}
        />
        <div className="field-hint">Score above this % triggers automatic approval</div>
      </div>
    </>
  );
}

function AutomationForm({ data, onUpdate }: { data: AutomationNodeData; onUpdate: (d: Partial<AutomationNodeData>) => void }) {
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAutomations().then((acts) => {
      setActions(acts);
      setLoading(false);
    });
  }, []);

  const selectedAction = actions.find((a) => a.id === data.actionId);

  const handleActionChange = (actionId: string) => {
    onUpdate({ actionId, actionParams: {} });
  };

  const handleParamChange = (param: string, value: string) => {
    onUpdate({ actionParams: { ...data.actionParams, [param]: value } });
  };

  return (
    <>
      <div className="form-group">
        <label className="field-label">Title *</label>
        <input className="form-input" value={data.title} onChange={(e) => onUpdate({ title: e.target.value })} placeholder="Automation step title" />
      </div>
      <div className="form-group">
        <label className="field-label">Action</label>
        {loading ? (
          <div className="loading-text">Loading actions...</div>
        ) : (
          <select className="form-input form-select" value={data.actionId} onChange={(e) => handleActionChange(e.target.value)}>
            <option value="">— Select an action —</option>
            {actions.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        )}
      </div>
      {selectedAction && selectedAction.params.length > 0 && (
        <div className="form-group">
          <label className="field-label">Action Parameters</label>
          {selectedAction.params.map((param) => (
            <div key={param} className="param-row">
              <label className="param-label">{param}</label>
              <input
                className="form-input"
                placeholder={`Enter ${param}...`}
                value={data.actionParams[param] || ''}
                onChange={(e) => handleParamChange(param, e.target.value)}
              />
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function EndForm({ data, onUpdate }: { data: EndNodeData; onUpdate: (d: Partial<EndNodeData>) => void }) {
  return (
    <>
      <div className="form-group">
        <label className="field-label">End Message</label>
        <textarea className="form-input form-textarea" value={data.endMessage} onChange={(e) => onUpdate({ endMessage: e.target.value })} placeholder="Workflow completed message..." rows={3} />
      </div>
      <div className="form-group">
        <label className="field-label">Generate Summary Report</label>
        <div className="toggle-row">
          <button
            className={`toggle-btn ${data.summaryFlag ? 'active' : ''}`}
            onClick={() => onUpdate({ summaryFlag: !data.summaryFlag })}
          >
            <span className="toggle-thumb" />
          </button>
          <span className="toggle-text">{data.summaryFlag ? 'Enabled' : 'Disabled'}</span>
        </div>
      </div>
    </>
  );
}

const NODE_TYPE_LABELS: Record<string, string> = {
  start: 'Start Node',
  task: 'Task Node',
  approval: 'Approval Node',
  automation: 'Automation Node',
  end: 'End Node',
};

const NODE_TYPE_COLORS: Record<string, string> = {
  start: '#6366f1',
  task: '#0ea5e9',
  approval: '#f59e0b',
  automation: '#8b5cf6',
  end: '#ef4444',
};

export function NodePanel({ node, onUpdate, onDelete }: NodePanelProps) {
  if (!node) {
    return (
      <aside className="node-panel empty-panel">
        <div className="empty-state">
          <div className="empty-icon">◈</div>
          <div className="empty-title">No node selected</div>
          <div className="empty-desc">Click any node on the canvas to edit its properties</div>
        </div>
      </aside>
    );
  }

  const data = node.data as unknown as WorkflowNodeData;
  const color = NODE_TYPE_COLORS[node.type!] || '#6366f1';

  const handleUpdate = (partial: Partial<WorkflowNodeData>) => {
    onUpdate(node.id, partial);
  };

  return (
    <aside className="node-panel">
      <div className="panel-header" style={{ borderColor: color }}>
        <div className="panel-type" style={{ color }}>{NODE_TYPE_LABELS[node.type!]}</div>
        <button className="delete-btn" onClick={() => onDelete(node.id)} title="Delete node">
          🗑
        </button>
      </div>

      <div className="panel-body">
        {data.type === 'start' && (
          <StartForm data={data} onUpdate={handleUpdate as (d: Partial<StartNodeData>) => void} />
        )}
        {data.type === 'task' && (
          <TaskForm data={data} onUpdate={handleUpdate as (d: Partial<TaskNodeData>) => void} />
        )}
        {data.type === 'approval' && (
          <ApprovalForm data={data} onUpdate={handleUpdate as (d: Partial<ApprovalNodeData>) => void} />
        )}
        {data.type === 'automation' && (
          <AutomationForm data={data} onUpdate={handleUpdate as (d: Partial<AutomationNodeData>) => void} />
        )}
        {data.type === 'end' && (
          <EndForm data={data} onUpdate={handleUpdate as (d: Partial<EndNodeData>) => void} />
        )}
      </div>

      <div className="panel-footer">
        <div className="node-id">ID: {node.id.slice(0, 8)}...</div>
      </div>
    </aside>
  );
}
