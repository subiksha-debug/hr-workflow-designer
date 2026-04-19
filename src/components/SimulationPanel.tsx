import type { SimulationResult } from '../types';

interface SimulationPanelProps {
  result: SimulationResult | null;
  loading: boolean;
  onClose: () => void;
}

const STATUS_ICONS: Record<string, string> = {
  success: '✓',
  warning: '⚠',
  error: '✕',
};

const STATUS_COLORS: Record<string, string> = {
  success: '#4ade80',
  warning: '#fbbf24',
  error: '#f87171',
};

const NODE_TYPE_ICONS: Record<string, string> = {
  start: '▶',
  task: '📋',
  approval: '✅',
  automation: '⚙️',
  end: '🏁',
};

export function SimulationPanel({ result, loading, onClose }: SimulationPanelProps) {
  return (
    <div className="sim-overlay">
      <div className="sim-panel">
        <div className="sim-header">
          <div className="sim-title">
            <span className="sim-icon">⚡</span>
            Workflow Simulation
          </div>
          <button className="sim-close" onClick={onClose}>✕</button>
        </div>

        {loading && (
          <div className="sim-loading">
            <div className="sim-spinner" />
            <div className="sim-loading-text">Running workflow simulation...</div>
          </div>
        )}

        {!loading && result && (
          <div className="sim-body">
            {/* Summary Banner */}
            <div className={`sim-summary ${result.success ? 'success' : 'error'}`}>
              <span>{result.success ? '✓' : '✕'}</span>
              <span>{result.summary}</span>
            </div>

            {/* Errors */}
            {result.errors.length > 0 && (
              <div className="sim-errors">
                <div className="sim-section-title">Validation Errors</div>
                {result.errors.map((err, i) => (
                  <div key={i} className="sim-error-item">
                    <span className="sim-error-bullet">✕</span>
                    {err}
                  </div>
                ))}
              </div>
            )}

            {/* Steps */}
            {result.steps.length > 0 && (
              <div className="sim-steps">
                <div className="sim-section-title">Execution Log</div>
                <div className="steps-timeline">
                  {result.steps.map((step, idx) => (
                    <div key={step.nodeId} className="step-item">
                      <div className="step-connector">
                        <div
                          className="step-dot"
                          style={{ background: STATUS_COLORS[step.status] }}
                        >
                          {STATUS_ICONS[step.status]}
                        </div>
                        {idx < result.steps.length - 1 && <div className="step-line" />}
                      </div>
                      <div className="step-content">
                        <div className="step-header">
                          <span className="step-node-icon">{NODE_TYPE_ICONS[step.nodeType]}</span>
                          <span className="step-title">{step.title}</span>
                          <span className="step-type">{step.nodeType.toUpperCase()}</span>
                        </div>
                        <div className="step-message">{step.message}</div>
                        <div className="step-time">
                          {new Date(step.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
