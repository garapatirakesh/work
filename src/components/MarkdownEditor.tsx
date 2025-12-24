// import CodeMirror from '@uiw/react-codemirror';
// import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
// import { languages } from '@codemirror/language-data';

interface MarkdownEditorProps {
    value?: string;
    onChange?: (val: string) => void;
    label?: string;
}

const MarkdownEditor = ({ value = "# Hello World", onChange, label = "MARKDOWN" }: MarkdownEditorProps) => {
    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'hsl(var(--background))' }}>
            <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid hsl(var(--border))', fontSize: '0.875rem', fontWeight: 500, color: 'hsl(var(--muted-foreground))' }}>
                {label} (Simple Mode)
            </div>
            <div style={{ flex: 1, overflow: 'auto', padding: '1rem' }}>
                <textarea
                    value={value}
                    onChange={(e) => onChange && onChange(e.target.value)}
                    style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        outline: 'none',
                        resize: 'none',
                        fontSize: '1rem',
                        fontFamily: 'monospace'
                    }}
                />
            </div>
        </div>
    );
};

export default MarkdownEditor;
