interface EditorTabsProps {
    activeTab: 'markdown' | 'diagram-code';
    onChange: (tab: 'markdown' | 'diagram-code') => void;
}

const EditorTabs = ({ activeTab, onChange }: EditorTabsProps) => {
    return (
        <div style={{ display: 'flex', borderBottom: '1px solid hsl(var(--border))', background: 'hsl(var(--muted)/0.2)' }}>
            <button
                onClick={() => onChange('markdown')}
                style={{
                    flex: 1,
                    padding: '0.6rem',
                    border: 'none',
                    borderBottom: activeTab === 'markdown' ? '2px solid hsl(var(--primary))' : 'none',
                    background: 'transparent',
                    fontWeight: 500,
                    color: activeTab === 'markdown' ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                    cursor: 'pointer'
                }}
            >
                Document
            </button>
            <button
                onClick={() => onChange('diagram-code')}
                style={{
                    flex: 1,
                    padding: '0.6rem',
                    border: 'none',
                    borderBottom: activeTab === 'diagram-code' ? '2px solid hsl(var(--primary))' : 'none',
                    background: 'transparent',
                    fontWeight: 500,
                    color: activeTab === 'diagram-code' ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                    cursor: 'pointer'
                }}
            >
                Diagram Code
            </button>
        </div>
    );
};

export default EditorTabs;
