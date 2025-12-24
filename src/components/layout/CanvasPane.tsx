import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import CustomCanvas from '../canvas/CustomCanvas';
import InsertPanel from '../canvas/InsertPanel';
import CodePanel from '../canvas/CodePanel';
import {
    MousePointer2,
    Square,
    Circle,
    ArrowUpRight,
    Minus,
    Pencil,
    Type,
    Wand2,
    BoxSelect,
    MessageSquare,
    Move,
    Trash2,
    Plus,
    Lock,
    Unlock,
    Sparkles,
    Code
} from 'lucide-react';
import { CanvasTool } from '../../types/canvas';

interface CanvasPaneProps {
    propNodes: any[];
    propEdges: any[];
    onGenerate: (prompt: string) => Promise<void>;
    isGenerating: boolean;
    onNodeAdd: (node: any) => void;
    onEdgeAdd: (edge: any) => void;
    onNodeUpdate: (id: string, updates: any) => void;
    onDelete: (cls: { nodeIds: string[], edgeIds: string[] }) => void;
    onClearCanvas: () => void;
    onGroupNodes: (nodeIds: string[]) => void;
    onCopyNodes: (nodeIds: string[]) => void;
    viewport: { x: number, y: number, zoom: number };
    onViewportChange: (vp: { x: number, y: number, zoom: number }) => void;
    diagramCode?: string;
    onDiagramCodeChange?: (code: string) => void;
}

const CanvasPane = forwardRef<any, CanvasPaneProps>(({ propNodes, propEdges, onGenerate, isGenerating, onNodeAdd, onEdgeAdd, onNodeUpdate, onDelete, onClearCanvas, onGroupNodes, onCopyNodes,
    viewport, onViewportChange, diagramCode = '', onDiagramCodeChange
}: CanvasPaneProps, ref) => {
    const canvasRef = useRef<any>(null);

    useImperativeHandle(ref, () => ({
        exportToPNG: () => {
            canvasRef.current?.exportToPNG?.();
        }
    }));

    const [isInsertPanelOpen, setIsInsertPanelOpen] = useState(false);
    const [insertPanelPosition, setInsertPanelPosition] = useState({ x: 0, y: 0 });
    const [activeTool, setActiveTool] = useState<string>(CanvasTool.Selection);
    const [isLocked, setIsLocked] = useState(false);
    const [isCodePanelOpen, setIsCodePanelOpen] = useState(false);

    const plusButtonRef = useRef<HTMLButtonElement>(null);

    const handlePlusClick = () => {
        if (plusButtonRef.current) {
            const rect = plusButtonRef.current.getBoundingClientRect();
            setInsertPanelPosition({
                x: rect.right + 8,
                y: rect.top
            });
            setIsInsertPanelOpen(true);
        }
    };

    const handleAIAssistantClick = () => {
        window.dispatchEvent(new CustomEvent('focus-ai-prompt'));
    };

    const handleInsert = (type: string) => {
        if (type === 'image') {
            const url = window.prompt('Enter Image URL:');
            if (url) {
                // Get current center of viewport for insertion or just use stamp mode
                setActiveTool(`stamp:image:${url}`);
            }
            setIsInsertPanelOpen(false);
            return;
        }

        if (type.startsWith('icon:') || ['shape', 'rectangle', 'circle', 'diamond', 'triangle', 'cloud', 'cylinder', 'figure', 'device-frame', 'comment'].includes(type)) {
            setActiveTool(`stamp:${type}`);
            setIsInsertPanelOpen(false);
            return;
        }
        setIsInsertPanelOpen(false);
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'j') {
                e.preventDefault();
                handleAIAssistantClick();
            }
            const keyMap: Record<string, string> = {
                'v': CanvasTool.Selection,
                'h': CanvasTool.Hand,
                'r': CanvasTool.Rectangle,
                'e': CanvasTool.Ellipse,
                'c': CanvasTool.Connector,
                'l': CanvasTool.Line,
                'p': CanvasTool.Freehand,
                't': CanvasTool.Text,
                's': CanvasTool.Style,
                'f': CanvasTool.Frame,
                'k': CanvasTool.Comment,
            };
            const lowerKey = e.key.toLowerCase();
            if (keyMap[lowerKey] && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
                setActiveTool(keyMap[lowerKey]);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isGenerating]);

    const handleZoomIn = () => onViewportChange({ ...viewport, zoom: Math.min(5, viewport.zoom + 0.1) });
    const handleZoomOut = () => onViewportChange({ ...viewport, zoom: Math.max(0.1, viewport.zoom - 0.1) });
    const handleZoomReset = () => onViewportChange({ ...viewport, zoom: 1 });

    const tools = [
        { id: CanvasTool.Selection, icon: MousePointer2, label: 'Select (V)' },
        { id: CanvasTool.Hand, icon: Move, label: 'Pan (H)' },
        { id: CanvasTool.Rectangle, icon: Square, label: 'Rectangle (R)' },
        { id: CanvasTool.Ellipse, icon: Circle, label: 'Ellipse (E)' },
        { id: CanvasTool.Connector, icon: ArrowUpRight, label: 'Connector (C)' },
        { id: CanvasTool.Line, icon: Minus, label: 'Line (L)' },
        { id: CanvasTool.Freehand, icon: Pencil, label: 'Freehand (P)' },
        { id: CanvasTool.Text, icon: Type, label: 'Text (T)' },
        { id: CanvasTool.Style, icon: Wand2, label: 'Style (S)' },
        { id: CanvasTool.Frame, icon: BoxSelect, label: 'Frame (F)' },
        { id: CanvasTool.Comment, icon: MessageSquare, label: 'Comment (K)' },
    ];

    const toolButtonStyle = (isActive: boolean): React.CSSProperties => ({
        padding: '8px',
        borderRadius: '6px',
        border: 'none',
        background: isActive ? '#eff6ff' : 'transparent',
        color: isActive ? '#3b82f6' : '#6b7280',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    });

    return (
        <div style={{ height: '100%', width: '100%', display: 'flex', backgroundColor: '#f3f4f6', position: 'relative', overflow: 'hidden' }}>
            <div style={{
                width: '48px',
                borderRight: '1px solid #e5e7eb',
                backgroundColor: 'white',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                paddingTop: '0.75rem',
                gap: '0.5rem',
                zIndex: 20,
                boxShadow: '1px 0 2px rgba(0,0,0,0.02)'
            }}>
                <button
                    ref={plusButtonRef}
                    onClick={handlePlusClick}
                    title="Insert Menu"
                    style={toolButtonStyle(isInsertPanelOpen)}
                >
                    <Plus size={18} />
                </button>

                <button
                    onClick={handleAIAssistantClick}
                    title="AI Assistant (Ctrl+J)"
                    style={toolButtonStyle(false)}
                >
                    <Sparkles size={18} color="#ec4899" />
                </button>

                <button
                    onClick={() => setIsCodePanelOpen(!isCodePanelOpen)}
                    title="Toggle Code Panel"
                    style={toolButtonStyle(isCodePanelOpen)}
                >
                    <Code size={18} />
                </button>

                <div style={{ width: '24px', height: '1px', backgroundColor: '#e5e7eb', margin: '4px 0' }} />

                {tools.map(tool => (
                    <button
                        key={tool.id}
                        onClick={() => setActiveTool(tool.id)}
                        title={tool.label}
                        style={toolButtonStyle(activeTool === tool.id)}
                    >
                        <tool.icon size={18} />
                    </button>
                ))}

                <button
                    onClick={() => onClearCanvas()}
                    title="Clear Canvas"
                    style={{ ...toolButtonStyle(false), marginTop: 'auto' }}
                >
                    <Trash2 size={18} />
                </button>

                <button
                    onClick={() => setIsLocked(!isLocked)}
                    title={isLocked ? "Unlock Canvas" : "Lock Canvas"}
                    style={{
                        ...toolButtonStyle(isLocked),
                        background: isLocked ? '#fef2f2' : 'transparent',
                        color: isLocked ? '#ef4444' : '#6b7280',
                        marginBottom: '1rem'
                    }}
                >
                    {isLocked ? <Lock size={18} /> : <Unlock size={18} />}
                </button>
            </div>

            <div style={{ flex: isCodePanelOpen ? 0.6 : 1, position: 'relative', overflow: 'hidden', transition: 'flex 0.3s ease' }}>
                <CustomCanvas
                    ref={canvasRef}
                    propNodes={propNodes}
                    propEdges={propEdges}
                    onGenerate={onGenerate}
                    isGenerating={isGenerating}
                    onNodeAdd={onNodeAdd}
                    activeTool={activeTool}
                    onEdgeAdd={onEdgeAdd}
                    onNodeUpdate={onNodeUpdate}
                    onDelete={onDelete}
                    onGroupNodes={onGroupNodes}
                    onCopyNodes={onCopyNodes}
                    viewport={viewport}
                    onViewportChange={onViewportChange}
                    isLocked={isLocked}
                />

                <div style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    backgroundColor: 'white',
                    padding: '2px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    border: '1px solid #e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    zIndex: 30
                }}>
                    <button onClick={handleZoomOut} style={zoomButtonStyle}>-</button>
                    <div onClick={handleZoomReset} style={zoomLabelStyle}>
                        {Math.round(viewport.zoom * 100)}%
                    </div>
                    <button onClick={handleZoomIn} style={zoomButtonStyle}>+</button>
                </div>
            </div>

            {isCodePanelOpen && (
                <div style={{ width: '40%', height: '100%', overflow: 'hidden' }}>
                    <CodePanel
                        value={diagramCode}
                        onChange={(code) => onDiagramCodeChange?.(code)}
                        onClose={() => setIsCodePanelOpen(false)}
                    />
                </div>
            )}

            <InsertPanel
                isOpen={isInsertPanelOpen}
                onClose={() => setIsInsertPanelOpen(false)}
                anchorPosition={insertPanelPosition}
                onInsert={handleInsert}
            />
        </div>
    );
});

const zoomButtonStyle: React.CSSProperties = {
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: 'none',
    color: '#4b5563',
    fontSize: '18px',
    cursor: 'pointer',
    borderRadius: '4px',
};

const zoomLabelStyle: React.CSSProperties = {
    padding: '0 8px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#374151',
    cursor: 'pointer',
    minWidth: '45px',
    textAlign: 'center'
};

export default CanvasPane;
