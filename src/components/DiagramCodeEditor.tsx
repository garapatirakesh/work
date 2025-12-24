import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import { yaml } from '@codemirror/legacy-modes/mode/yaml'; // close enough for MVP

interface DiagramCodeEditorProps {
    value?: string;
    onChange?: (val: string) => void;
}

const DiagramCodeEditor = ({ value = "", onChange }: DiagramCodeEditorProps) => {
    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'hsl(var(--background))' }}>
            <div style={{ padding: '0.5rem 1rem', borderBottom: '1px solid hsl(var(--border))', fontSize: '0.875rem', fontWeight: 500, color: 'hsl(var(--muted-foreground))' }}>
                DIAGRAM CODE
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
                <CodeMirror
                    value={value}
                    height="100%"
                    extensions={[StreamLanguage.define(yaml)]}
                    onChange={(val) => onChange && onChange(val)}
                    theme="dark"
                    style={{ height: '100%', fontSize: '1rem' }}
                />
            </div>
        </div>
    );
};

export default DiagramCodeEditor;
