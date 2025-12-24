# Tech Stack - ASK Architect

This document details the technical infrastructure and libraries used in **ASK Architect** (formerly Eraser Clone).

## Core Framework & Language
- **React 18**: Used for building the user interface.
- **Vite**: Modern frontend build tool for fast development and bundling.
- **TypeScript**: Ensures type safety across the entire application.

## State Management
- **Zustand**: A small, fast, and scalable bearbones state-management solution used for:
  - File system state (`fileSystemStore.ts`)
  - UI state (view modes, sidebar toggles) (`uiStore.ts`)
  - Diagram state (filtering, selections) (`diagramStore.ts`)

## Diagramming & Visualization
- **ReactFlow**: Powering the canvas for rendering nodes and edges.
  - Custom nodes for "Architect" styling.
  - Interactive handles and smooth zooming/panning.

## Editor & DSL
- **@uiw/react-codemirror**: Integrated code editor for both Markdown and Diagram DSL.
- **Custom DSL Parser**: A custom utility (`dslParser.ts`) that converts text-based diagram definitions into ReactFlow-compatible nodes and edges.

## Styling & UI Components
- **Vanilla CSS**: Global styles defined in `index.css`.
- **Inline Styles**: Used within React components for precise control over the "Architect" aesthetic.
- **Lucide React**: Comprehensive icon library for UI elements (Share, Link, Box, etc.).
- **React Resizable Panels**: Provides the split-pane layout for Document/Canvas views.

## AI Integration
- **OpenAI SDK**: Interfaces with GPT-4 to generate diagram DSL from natural language prompts.
- **Custom AI Service**: Logic in `aiService.ts` handles prompt engineering and structured response parsing.

## Infrastructure & Routing
- **React Router DOM**: Client-side routing for Dashboard and Editor views.
- **Netlify & Vercel**: Configurations included for seamless deployment.

## Key Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| `react` | ^18.2.0 | Core UI Library |
| `reactflow` | ^11.11.3 | Canvas Rendering |
| `zustand` | ^4.5.2 | State Management |
| `react-router-dom` | ^6.22.3 | Navigation |
| `openai` | ^4.28.4 | AI Generation |
| `lucide-react` | ^0.363.0 | Icons |
| `react-resizable-panels` | ^2.0.16 | Split Layout |
| `@uiw/react-codemirror` | ^4.21.25 | Code Editor |
