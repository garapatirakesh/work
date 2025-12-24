# ASK Architect - Enhanced Features

## Overview
This application now supports advanced diagramming capabilities similar to ASK Architect, including:
- Visual diagram editor with canvas-based rendering
- DSL (Domain-Specific Language) code editor with syntax highlighting
- Bi-directional sync between visual and code representations
- Enhanced grouping support for organizing diagram elements

## New Features

### 1. Code Panel with Syntax Highlighting
- **Toggle Code View**: Click the Code icon in the left toolbar to show/hide the code panel
- **Syntax Highlighting**: Custom DSL language support with color-coded elements:
  - **Purple**: Metadata keywords (title, description, type, theme)
  - **Cyan**: Property names (icon, color, label, etc.)
  - **Green**: String values
  - **Orange**: Operators (arrows: ->, -->)
  - **Blue**: Node identifiers
  - **Gray**: Comments (// or #)

### 2. Enhanced Group Rendering
Groups now display with:
- Colored header bar with label
- Dashed borders for visual distinction
- Subtle background fill
- Support for nested elements

### 3. DSL Syntax

#### Metadata
```
title Your Diagram Title
description A description of your diagram
type architecture
theme dark
```

#### Groups
```
Group Name [icon: layers, color: blue] {
  Child Node 1 [icon: database]
  Child Node 2 [icon: server]
}
```

#### Nodes
```
Node Name [icon: database, color: blue, label: "Custom Label"]
```

#### Edges/Connections
```
Source -> Target
Source -> Target [label: "Connection Label"]
```

### 4. Sample Architecture

See `sample-architecture.dsl` for a complete example of a microservices architecture diagram.

## Usage

### Creating Diagrams

**Visual Method:**
1. Use the toolbar on the left to select tools (Rectangle, Circle, Connector, etc.)
2. Click the "+" button to insert shapes and icons
3. Draw connections by selecting the Connector tool and clicking between nodes
4. Group nodes by selecting multiple nodes and clicking the Group button

**Code Method:**
1. Click the Code icon to open the code panel
2. Write DSL code following the syntax above
3. Changes in code automatically update the visual diagram
4. Changes in the visual diagram automatically update the code

### Keyboard Shortcuts
- `V`: Selection tool
- `H`: Hand/Pan tool
- `R`: Rectangle
- `E`: Ellipse
- `C`: Connector
- `L`: Line
- `T`: Text
- `Ctrl+J`: AI Assistant
- `Space`: Temporary pan mode
- `Delete/Backspace`: Delete selected elements
- `Enter`: Edit selected node label

## Color Palette

The DSL supports the following color names:
- `blue` - Primary blue
- `green` - Success green
- `orange` - Warning orange
- `purple` - Accent purple
- `red` - Error red
- `yellow` - Highlight yellow
- `cyan` - Info cyan
- `pink` - Accent pink

## Icon Library

Supports all Lucide icons. Common examples:
- `database` - Database icon
- `server` - Server icon
- `layers` - Layers icon
- `settings` - Settings icon
- `bell` - Notification icon
- `shield` - Security icon
- `bar-chart-2` - Analytics icon
- `file-text` - Document icon
- `globe` - Global/External icon
- `bank` - Banking icon
- `credit-card` - Payment icon

## Technical Implementation

### Components
- **CodePanel**: Syntax-highlighted DSL editor using CodeMirror
- **CoreRenderer**: Canvas-based rendering engine with group support
- **CustomCanvas**: Main canvas component with interaction handling
- **CanvasPane**: Layout component integrating canvas and code panel

### Bi-directional Sync
- Visual changes → DSL: Automatic serialization using `serializeToDSL`
- DSL changes → Visual: Automatic parsing using `parseDSL`
- Debounced updates (800ms) to prevent excessive re-renders

## Future Enhancements
- Export diagrams as PNG/SVG
- Collaborative editing
- Version history
- Template library
- Advanced styling options
