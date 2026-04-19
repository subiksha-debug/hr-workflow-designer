import { ReactFlowProvider } from '@xyflow/react';
import { Sidebar } from './components/sidebar/Sidebar';
import { Canvas } from './components/Canvas';
import { NodePanel } from './components/NodePanel';
import { SimulationPanel } from './components/SimulationPanel';
import { useWorkflow } from './hooks/useWorkflow';
import type { NodeType } from './types';
import './App.css';

function App() {
  const {
    nodes,
    edges,
    selectedNode,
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
    runSimulation,
    handleExport,
    handleImport,
    clearCanvas,
  } = useWorkflow();

  return (
    <ReactFlowProvider>
      <div className="app">
        <Sidebar
          onAddNode={(type: NodeType) => addNode(type)}
          onExport={handleExport}
          onImport={handleImport}
          onClear={clearCanvas}
          nodeCount={nodes.length}
        />

        <div className="main">
          <header className="topbar">
            <div className="topbar-title">
              <span className="topbar-icon">◈</span>
              HR Workflow Designer
            </div>
            <div className="topbar-center">
              {nodes.length > 0 && (
                <div className="workflow-stats">
                  <span className="stat">{nodes.length} nodes</span>
                  <span className="stat-sep">·</span>
                  <span className="stat">{edges.length} connections</span>
                </div>
              )}
            </div>
            <div className="topbar-actions">
              <button
                className="run-btn"
                onClick={runSimulation}
                disabled={nodes.length === 0}
              >
                <span>▶</span> Run Simulation
              </button>
            </div>
          </header>

          {nodes.length === 0 && (
            <div className="empty-canvas">
              <div className="empty-canvas-icon">◈</div>
              <div className="empty-canvas-title">Start Building Your Workflow</div>
              <div className="empty-canvas-desc">
                Add nodes from the left panel or drag them onto the canvas
              </div>
              <div className="quick-start">
                {(['start', 'task', 'approval', 'automation', 'end'] as NodeType[]).map((type) => (
                  <button key={type} className="quick-btn" onClick={() => addNode(type)}>
                    + {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Canvas
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            onDropNode={addNode}
          />
        </div>

        <NodePanel
          node={selectedNode}
          onUpdate={updateNodeData}
          onDelete={deleteNode}
        />

        {showSim && (
          <SimulationPanel
            result={simResult}
            loading={simLoading}
            onClose={() => setShowSim(false)}
          />
        )}
      </div>
    </ReactFlowProvider>
  );
}

export default App;
