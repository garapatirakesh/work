import { Minus, Plus, MousePointer2, Hand, Maximize } from 'lucide-react';

interface CanvasToolbarProps {
    onZoomIn: () => void;
    onZoomOut: () => void;
    onFitContent: () => void;
    activeTool: 'pointer' | 'hand';
    onToolChange: (tool: 'pointer' | 'hand') => void;
}

const CanvasToolbar = ({ onZoomIn, onZoomOut, onFitContent, activeTool, onToolChange }: CanvasToolbarProps) => {
    return (
        <div style={{
            position: 'absolute',
            bottom: '2rem',
            left: '2rem',
            display: 'flex',
            gap: '0.5rem',
            padding: '0.5rem',
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            zIndex: 10
        }}>
            <div style={{ display: 'flex', gap: '2px', borderRight: '1px solid hsl(var(--border))', paddingRight: '0.5rem' }}>
                <button
                    onClick={() => onToolChange('pointer')}
                    style={{
                        padding: '6px',
                        background: activeTool === 'pointer' ? 'hsl(var(--accent))' : 'transparent',
                        borderRadius: '4px',
                        color: activeTool === 'pointer' ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                    title="Select Tool"
                >
                    <MousePointer2 size={18} />
                </button>
                <button
                    onClick={() => onToolChange('hand')}
                    style={{
                        padding: '6px',
                        background: activeTool === 'hand' ? 'hsl(var(--accent))' : 'transparent',
                        borderRadius: '4px',
                        color: activeTool === 'hand' ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                    title="Pan Tool"
                >
                    <Hand size={18} />
                </button>
            </div>

            <div style={{ display: 'flex', gap: '2px' }}>
                <button
                    onClick={onZoomOut}
                    style={{ background: 'transparent', border: 'none', padding: '6px', cursor: 'pointer', color: 'hsl(var(--foreground))' }}
                >
                    <Minus size={18} />
                </button>
                <button
                    onClick={onZoomIn}
                    style={{ background: 'transparent', border: 'none', padding: '6px', cursor: 'pointer', color: 'hsl(var(--foreground))' }}
                >
                    <Plus size={18} />
                </button>
                <button
                    onClick={onFitContent}
                    style={{ background: 'transparent', border: 'none', padding: '6px', cursor: 'pointer', color: 'hsl(var(--foreground))' }}
                    title="Fit Content"
                >
                    <Maximize size={18} />
                </button>
            </div>
        </div>
    );
};

export default CanvasToolbar;
