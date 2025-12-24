import type { ReactNode } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { GripVertical } from 'lucide-react';

interface SplitLayoutProps {
    leftArgs: ReactNode;
    rightArgs: ReactNode;
}

const SplitLayout = ({ leftArgs, rightArgs }: SplitLayoutProps) => {
    return (
        <PanelGroup direction="horizontal" style={{ height: '100%', width: '100%' }}>
            <Panel defaultSize={40} minSize={20} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {leftArgs}
            </Panel>

            <PanelResizeHandle style={{
                width: '10px',
                background: 'hsl(var(--border))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'col-resize',
                borderLeft: '1px solid hsl(var(--border))',
                borderRight: '1px solid hsl(var(--border))',
                zIndex: 50 // Ensure handle is above content
            }}>
                <GripVertical size={14} color="hsl(var(--muted-foreground))" />
            </PanelResizeHandle>

            <Panel minSize={20} style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
                {rightArgs}
            </Panel>
        </PanelGroup>
    );
};

export default SplitLayout;
