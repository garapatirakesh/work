import MarkdownEditor from '../MarkdownEditor';

interface DocumentPaneProps {
    markdown: string;
    diagramCode?: string;
    onChange: (value: string) => void;
    onDiagramCodeChange?: (value: string) => void;
    title?: string;
}

const DocumentPane = ({
    markdown,
    onChange,
    title = 'Untitled File'
}: DocumentPaneProps) => {
    return (
        <div style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'white',
            overflowY: 'auto',
            position: 'relative'
        }}>
            {/* Content */}
            <div style={{
                maxWidth: '800px',
                width: '100%',
                margin: '0 auto',
                padding: '40px 48px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column'
            }}>
                {/* Title Area */}
                <h1 style={{
                    fontSize: '2.25rem',
                    fontWeight: 700,
                    color: '#111827',
                    marginBottom: '0.5rem',
                    outline: 'none',
                    border: 'none',
                    background: 'transparent'
                }}>
                    {title}
                </h1>
                <p style={{ color: '#9ca3af', fontSize: '1rem', marginBottom: '2rem' }}>
                    Type your notes or document here — style with markdown.
                </p>

                {/* Generate Outline Placeholder */}
                <div style={{ marginBottom: '2rem' }}>
                    <button style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px dashed #e5e7eb',
                        borderRadius: '8px',
                        color: '#6b7280',
                        backgroundColor: '#f9fafb',
                        fontSize: '0.95rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        transition: 'background 0.2s'
                    }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                    >
                        ✨ Generate Outline
                    </button>
                </div>

                {/* Markdown Editor */}
                <div style={{ minHeight: '300px' }}>
                    <MarkdownEditor value={markdown} onChange={onChange} label="DOCUMENT" />
                </div>
            </div>

            {/* Bottom Toolbar */}
            <div style={{
                borderTop: '1px solid #f3f4f6',
                padding: '8px 24px',
                display: 'flex',
                gap: '12px',
                color: '#6b7280',
                fontSize: '0.85rem',
                backgroundColor: 'white',
                position: 'sticky',
                bottom: 0
            }}>
                <button>B</button>
                <button>I</button>
                <button>List</button>
                <button>Code</button>
            </div>
        </div>
    );
};

export default DocumentPane;
