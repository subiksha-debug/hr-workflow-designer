# HR Workflow Designer

A visual HR workflow builder built with React, TypeScript, and React Flow.

## Quick Start

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

---

## Architecture

```
src/
├── api/
│   └── mockApi.ts          # Mock API layer (GET /automations, POST /simulate)
├── components/
│   ├── nodes/
│   │   ├── StartNode.tsx
│   │   ├── TaskNode.tsx
│   │   ├── ApprovalNode.tsx
│   │   ├── AutomationNode.tsx
│   │   └── EndNode.tsx
│   ├── sidebar/
│   │   └── Sidebar.tsx
│   ├── Canvas.tsx           # React Flow canvas wrapper
│   ├── NodePanel.tsx        # Right-side node editing forms
│   └── SimulationPanel.tsx  # Workflow simulation modal
├── hooks/
│   └── useWorkflow.ts       # Central state management hook
├── types/
│   └── index.ts             # All TypeScript interfaces
├── App.tsx
└── App.css
```

### Design Decisions

- **`useWorkflow` hook** — single source of truth for all workflow state (nodes, edges, selection, simulation). No external state library needed at this scope.
- **Custom node components** — each node type is a standalone component, making it trivial to add new types.
- **NodePanel** — renders the correct form based on `node.type` using typed sub-components. Forms are fully controlled and update node data in real time.
- **Mock API** — simulates network delay with async/await. `simulateWorkflow` runs topological sort + cycle detection client-side before returning a step log.
- **TypeScript throughout** — strict types for all node data shapes via discriminated unions (`WorkflowNodeData`).

---

## Features

### Canvas
- Drag nodes from sidebar onto canvas
- Connect nodes by dragging from handle to handle
- Select a node to open its edit form
- Delete nodes/edges with the Delete key or the trash button
- Minimap for overview
- Zoom controls

### Node Types & Forms

| Node | Key Fields |
|------|-----------|
| Start | Title, metadata key-value pairs |
| Task | Title, description, assignee, due date, custom fields |
| Approval | Title, approver role, auto-approve threshold |
| Automation | Title, action (from API), dynamic action parameters |
| End | End message, summary flag toggle |

### Mock API
- `GET /automations` — returns 6 automation actions with dynamic params
- `POST /simulate` — validates graph (start/end presence, disconnected nodes, cycle detection), then runs topological traversal and returns a step-by-step execution log

### Simulation Panel
- Validates workflow structure before running
- Shows errors clearly (missing start, cycles, disconnected nodes)
- Displays timeline execution log with status indicators

### Bonus Features
- **Export** workflow as JSON
- **Import** workflow from JSON file
- **Clear canvas** button
- **MiniMap** with color-coded nodes
- **Empty canvas** quick-start buttons

---

## What I'd add with more time

- Undo/Redo (using `useHistoryState` or Zustand)
- Visual validation errors shown directly on nodes (red border)
- Auto-layout using `dagre`
- Node templates / presets
- Backend persistence with a real REST API (FastAPI + PostgreSQL)
- E2E tests with Playwright
- Storybook for node components
