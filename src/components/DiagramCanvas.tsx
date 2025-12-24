import { useCallback, useEffect } from 'react';
import ReactFlow, {
    Background,
    Controls,
    MiniMap,
    useNodesState,
    useEdgesState,
    addEdge,
    type Connection,
    type Edge,
    ConnectionMode,
    type Node
} from 'reactflow';
import 'reactflow/dist/style.css';
import { nodeTypes } from './canvas/nodeTypes';
import AIPrompt from './AIPrompt';

// Keeping initial as fallback
const defaultNodes: Node[] = [];
const defaultEdges: Edge[] = [];

interface DiagramCanvasProps {
    propNodes?: Node[];
    propEdges?: Edge[];
    onNodesChange?: (nodes: Node[]) => void;
    onGenerate?: (prompt: string) => void;
    isGenerating?: boolean;
}

const DiagramCanvas = ({ propNodes, propEdges, onGenerate, isGenerating }: DiagramCanvasProps) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [nodes, setNodes, onNodesChange] = useNodesState(defaultNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(defaultEdges);

    useEffect(() => {
        if (propNodes) setNodes(propNodes);
        if (propEdges) setEdges(propEdges);
    }, [propNodes, propEdges, setNodes, setEdges]);

    const onConnect = useCallback(
        (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges]
    );

    return (
        <div style={{ height: '100%', width: '100%', backgroundColor: 'hsl(var(--muted)/0.3)' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                connectionMode={ConnectionMode.Loose}
                fitView
            >
                <Background color="hsl(var(--border))" gap={20} />
                <Controls />
                <MiniMap style={{ height: 100 }} zoomable pannable />
            </ReactFlow>
            <AIPrompt onGenerate={onGenerate} isLoading={isGenerating} />
        </div>
    );
};

export default DiagramCanvas;
