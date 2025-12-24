import { useRef } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { StreamLanguage } from '@codemirror/language';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { EditorView } from '@codemirror/view';

interface CodePanelProps {
    value: string;
    onChange: (value: string) => void;
    onClose?: () => void;
}

// Custom DSL Language Definition
const dslLanguage = StreamLanguage.define({
    startState: () => ({ inGroup: false, inAttrs: false }),
    token: (stream, state) => {
        // Comments
        if (stream.match(/^\/\/.*/)) return 'comment';
        if (stream.match(/^#.*/)) return 'comment';

        // Metadata keywords
        if (stream.match(/^(title|description|type|theme)\s/)) return 'keyword';

        // Arrows and connectors
        if (stream.match(/->|-->|>/)) return 'operator';

        // Attributes in brackets
        if (stream.match(/\[/)) {
            state.inAttrs = true;
            return 'bracket';
        }
        if (state.inAttrs) {
            if (stream.match(/\]/)) {
                state.inAttrs = false;
                return 'bracket';
            }
            if (stream.match(/icon:|color:|label:|type:|x:|y:|width:|height:|layers:|database:|settings:|globe:|shield:|bar-chart-2:|file-text:|bell:/)) {
                return 'propertyName';
            }
            if (stream.match(/blue|green|orange|purple|red|yellow|cyan|pink/)) {
                return 'string';
            }
            if (stream.match(/[0-9]+/)) return 'number';
            if (stream.match(/,|:/)) return 'punctuation';
        }

        // Group markers
        if (stream.match(/\{/)) {
            state.inGroup = true;
            return 'bracket';
        }
        if (stream.match(/\}/)) {
            state.inGroup = false;
            return 'bracket';
        }

        // Quoted strings
        if (stream.match(/"[^"]*"/)) return 'string';

        // Node identifiers (capitalized words or multi-word)
        if (stream.match(/[A-Z][a-zA-Z0-9\s]*/)) return 'variableName';

        stream.next();
        return null;
    }
});

// Custom syntax highlighting theme
const dslHighlightStyle = HighlightStyle.define([
    { tag: tags.comment, color: '#6b7280', fontStyle: 'italic' },
    { tag: tags.keyword, color: '#8b5cf6', fontWeight: 'bold' },
    { tag: tags.operator, color: '#f59e0b' },
    { tag: tags.bracket, color: '#94a3b8' },
    { tag: tags.propertyName, color: '#06b6d4', fontWeight: '500' },
    { tag: tags.string, color: '#10b981' },
    { tag: tags.number, color: '#f97316' },
    { tag: tags.variableName, color: '#3b82f6', fontWeight: '500' },
    { tag: tags.punctuation, color: '#94a3b8' }
]);

const CodePanel = ({ value, onChange, onClose }: CodePanelProps) => {
    const editorRef = useRef<any>(null);

    return (
        <div style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#1e293b',
            borderLeft: '1px solid #334155'
        }}>
            {/* Header */}
            <div style={{
                padding: '0.75rem 1rem',
                borderBottom: '1px solid #334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#0f172a'
            }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#06b6d4' }}>
                        <polyline points="16 18 22 12 16 6"></polyline>
                        <polyline points="8 6 2 12 8 18"></polyline>
                    </svg>
                    <span style={{
                        fontSize: '0.875rem',
                        fontWeight: 600,
                        color: '#f1f5f9',
                        letterSpacing: '0.025em'
                    }}>
                        Code
                    </span>
                </div>
                {onClose && (
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#94a3b8',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '4px',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#334155';
                            e.currentTarget.style.color = '#f1f5f9';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.color = '#94a3b8';
                        }}
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                )}
            </div>

            {/* Code Editor */}
            <div style={{ flex: 1, overflow: 'auto' }}>
                <CodeMirror
                    ref={editorRef}
                    value={value}
                    height="100%"
                    extensions={[
                        dslLanguage,
                        syntaxHighlighting(dslHighlightStyle),
                        EditorView.lineWrapping
                    ]}
                    onChange={onChange}
                    theme="dark"
                    basicSetup={{
                        lineNumbers: true,
                        highlightActiveLineGutter: true,
                        highlightActiveLine: true,
                        foldGutter: true,
                        dropCursor: true,
                        indentOnInput: true,
                        bracketMatching: true,
                        closeBrackets: true,
                        autocompletion: true,
                        highlightSelectionMatches: true
                    }}
                    style={{
                        height: '100%',
                        fontSize: '14px',
                        fontFamily: '"Fira Code", "Consolas", "Monaco", monospace'
                    }}
                />
            </div>

            {/* Footer with hints */}
            <div style={{
                padding: '0.5rem 1rem',
                borderTop: '1px solid #334155',
                backgroundColor: '#0f172a',
                fontSize: '0.75rem',
                color: '#64748b',
                display: 'flex',
                gap: '1rem',
                flexWrap: 'wrap'
            }}>
                <span>💡 <strong style={{ color: '#8b5cf6' }}>Groups:</strong> Name {'{'} ... {'}'}</span>
                <span>💡 <strong style={{ color: '#06b6d4' }}>Nodes:</strong> Name [icon: database, color: blue]</span>
                <span>💡 <strong style={{ color: '#f59e0b' }}>Edges:</strong> A -&gt; B</span>
            </div>
        </div>
    );
};

export default CodePanel;
