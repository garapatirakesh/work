import { useState } from 'react';
import { Layout, MessageSquare } from 'lucide-react';

interface QuestionOption {
    label: string;
    value: string;
}

interface FollowUpQuestion {
    id: string;
    text: string;
    type: 'single' | 'multiple';
    options: QuestionOption[];
}

interface AISidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onGenerate: (prompt: string, answers: Record<string, any>) => void;
    isLoading: boolean;
    diagramCode?: string;
}

const AISidebar = ({ isOpen, onClose, onGenerate, isLoading, diagramCode = '' }: AISidebarProps) => {
    const [activeTab, setActiveTab] = useState<'ai' | 'code'>('ai');
    const [promptHistory] = useState<string[]>(['generate a image processing using machine learning']);

    // Mock follow-up questions state
    const [questions] = useState<FollowUpQuestion[]>([
        {
            id: 'scope',
            text: 'Should the diagram focus on the entire lifecycle of image processing with machine learning, such as data collection through deployment, or just a specific aspect (like model training or inference)?',
            type: 'single',
            options: [
                { label: 'Entire lifecycle', value: 'lifecycle' },
                { label: 'Model training only', value: 'training' },
                { label: 'Inference/application only', value: 'inference' },
                { label: 'Other specific aspect', value: 'other' }
            ]
        },
        {
            id: 'steps',
            text: 'Which key steps are involved in your process, if any?',
            type: 'multiple',
            options: [
                { label: 'Data acquisition', value: 'acquisition' },
                { label: 'Data preprocessing', value: 'preprocessing' },
                { label: 'Feature extraction', value: 'extraction' },
                { label: 'Model selection', value: 'selection' },
                { label: 'Model training', value: 'training' },
                { label: 'Model evaluation', value: 'evaluation' },
                { label: 'Deployment', value: 'deployment' },
                { label: 'Other', value: 'other' }
            ]
        }
    ]);

    const [answers, setAnswers] = useState<Record<string, any>>({
        scope: 'lifecycle',
        steps: ['acquisition', 'preprocessing', 'training']
    });

    if (!isOpen) return null;

    const handleOptionToggle = (questionId: string, value: string, isMultiple: boolean) => {
        if (isMultiple) {
            const current = answers[questionId] || [];
            const next = current.includes(value)
                ? current.filter((v: string) => v !== value)
                : [...current, value];
            setAnswers({ ...answers, [questionId]: next });
        } else {
            setAnswers({ ...answers, [questionId]: value });
        }
    };

    return (
        <div style={{
            width: '380px',
            height: '100%',
            backgroundColor: 'white',
            borderLeft: '1px solid #e5e7eb',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 30,
            boxShadow: '-2px 0 10px rgba(0,0,0,0.02)'
        }}>
            {/* Header Tabs */}
            <div style={{
                display: 'flex',
                borderBottom: '1px solid #e5e7eb',
                height: '48px'
            }}>
                {(['ai', 'code'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={{
                            flex: 1,
                            border: 'none',
                            background: 'none',
                            fontSize: '0.875rem',
                            fontWeight: activeTab === tab ? 600 : 500,
                            color: activeTab === tab ? '#111827' : '#6b7280',
                            position: 'relative',
                            cursor: 'pointer'
                        }}
                    >
                        {tab.toUpperCase()}
                        {activeTab === tab && (
                            <div style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: '2px',
                                backgroundColor: '#3b82f6'
                            }} />
                        )}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                {activeTab === 'ai' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {/* Status Icon */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#374151' }}>
                            <Layout size={20} className="text-blue-500" />
                            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Flow Chart</span>
                            <span style={{ color: '#9ca3af', fontSize: '0.8rem', fontWeight: 400 }}>Visualize process and logic flows</span>
                        </div>

                        {/* Prompt History */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>Prompt History</div>
                            {promptHistory.map((h, i) => (
                                <div key={i} style={{
                                    padding: '0.75rem',
                                    backgroundColor: '#f9fafb',
                                    borderRadius: '8px',
                                    fontSize: '0.875rem',
                                    color: '#4b5563',
                                    border: '1px solid #e5e7eb',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}>
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: '8px' }}>{h}</span>
                                    <MessageSquare size={14} style={{ color: '#9ca3af' }} />
                                </div>
                            ))}
                        </div>

                        {/* AI Assist - Follow up questions */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ fontSize: '1rem', fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                AI Assist — <span style={{ color: '#6b7280', fontWeight: 400 }}>follow up questions</span>
                            </div>

                            {questions.map((q, idx) => (
                                <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    <div style={{ fontSize: '0.9rem', color: '#374151', lineHeight: '1.4' }}>
                                        {idx + 1}. {q.text}
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {q.options.map(opt => {
                                            const isSelected = q.type === 'multiple'
                                                ? answers[q.id]?.includes(opt.value)
                                                : answers[q.id] === opt.value;

                                            return (
                                                <button
                                                    key={opt.value}
                                                    onClick={() => handleOptionToggle(q.id, opt.value, q.type === 'multiple')}
                                                    style={{
                                                        padding: '0.5rem 0.75rem',
                                                        borderRadius: '6px',
                                                        border: '1px solid',
                                                        borderColor: isSelected ? '#3b82f6' : '#e5e7eb',
                                                        backgroundColor: isSelected ? '#eff6ff' : 'white',
                                                        color: isSelected ? '#3b82f6' : '#4b5563',
                                                        fontSize: '0.85rem',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.5rem',
                                                        transition: 'all 0.1s'
                                                    }}
                                                >
                                                    <div style={{
                                                        width: '14px',
                                                        height: '14px',
                                                        borderRadius: q.type === 'single' ? '50%' : '3px',
                                                        border: `1px solid ${isSelected ? '#3b82f6' : '#d1d5db'}`,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}>
                                                        {isSelected && (
                                                            <div style={{
                                                                width: '6px',
                                                                height: '6px',
                                                                borderRadius: q.type === 'single' ? '50%' : '1px',
                                                                backgroundColor: '#3b82f6'
                                                            }} />
                                                        )}
                                                    </div>
                                                    {opt.label}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Generate Button */}
                        <div style={{ marginTop: 'auto', paddingTop: '1rem', display: 'flex', gap: '0.75rem' }}>
                            <button
                                onClick={onClose}
                                style={{
                                    flex: 1,
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid #e5e7eb',
                                    background: 'white',
                                    color: '#374151',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                Back
                            </button>
                            <button
                                onClick={() => onGenerate(promptHistory[0], answers)}
                                disabled={isLoading}
                                style={{
                                    flex: 2,
                                    padding: '0.75rem',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: '#3b82f6',
                                    color: 'white',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '0.5rem',
                                    opacity: isLoading ? 0.7 : 1
                                }}
                            >
                                {isLoading ? (
                                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: '2px solid white', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
                                ) : (
                                    <>Generate <span style={{ opacity: 0.7, fontSize: '0.75rem', fontWeight: 400 }}>Ctrl↵</span></>
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '1rem' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>Current Diagram DSL</div>
                        <div style={{
                            flex: 1,
                            backgroundColor: '#1e293b',
                            color: '#e2e8f0',
                            padding: '1rem',
                            borderRadius: '8px',
                            fontFamily: 'monospace',
                            fontSize: '0.8rem',
                            overflow: 'auto',
                            whiteSpace: 'pre',
                            border: '1px solid #334155'
                        }}>
                            {diagramCode || '// No code generated yet'}
                        </div>
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(diagramCode);
                                alert('Code copied to clipboard!');
                            }}
                            style={{
                                padding: '0.75rem',
                                borderRadius: '8px',
                                border: '1px solid #e5e7eb',
                                background: 'white',
                                color: '#374151',
                                fontWeight: 500,
                                cursor: 'pointer',
                                fontSize: '0.85rem'
                            }}
                        >
                            Copy DSL Code
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default AISidebar;
