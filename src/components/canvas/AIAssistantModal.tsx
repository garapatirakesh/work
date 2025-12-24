import { useState, useEffect } from 'react';
import { Sparkles, X, Check, ChevronRight, Loader2, MessageSquare } from 'lucide-react';
import { getFollowUpQuestions } from '../../services/aiService';
import type { Question } from '../../services/aiService';

interface AIAssistantModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialPrompt: string;
    onGenerate: (prompt: string, answers: string) => Promise<void>;
    isGenerating: boolean;
}

const AIAssistantModal = ({ isOpen, onClose, initialPrompt, onGenerate, isGenerating }: AIAssistantModalProps) => {
    const [step, setStep] = useState<'initial' | 'questions' | 'generating'>('initial');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [answers, setAnswers] = useState<Record<string, any>>({});
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);

    useEffect(() => {
        if (isOpen && initialPrompt) {
            handleStart();
        }
    }, [isOpen]);

    const handleStart = async () => {
        setIsLoadingQuestions(true);
        setStep('initial');
        const q = await getFollowUpQuestions(initialPrompt);
        setQuestions(q);
        setIsLoadingQuestions(false);
        setStep('questions');
    };

    const handleToggleOption = (qId: string, option: string, multi: boolean) => {
        setAnswers(prev => {
            const current = prev[qId] || (multi ? [] : '');
            if (multi) {
                const arr = Array.isArray(current) ? [...current] : [];
                const idx = arr.indexOf(option);
                if (idx > -1) arr.splice(idx, 1);
                else arr.push(option);
                return { ...prev, [qId]: arr };
            } else {
                return { ...prev, [qId]: option };
            }
        });
    };

    const handleTextChange = (qId: string, val: string) => {
        setAnswers(prev => ({ ...prev, [qId]: val }));
    };

    const handleGenerate = async () => {
        setStep('generating');
        const summary = questions.map(q => {
            const ans = answers[q.id];
            return `${q.text}: ${Array.isArray(ans) ? ans.join(', ') : ans}`;
        }).join('\n');

        await onGenerate(initialPrompt, summary);
        onClose();
        // Reset state
        setStep('initial');
        setAnswers({});
    };

    if (!isOpen) return null;

    return (
        <div style={overlayStyle}>
            <div style={modalStyle}>
                <div style={headerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={iconBadgeStyle}><Sparkles size={16} /></div>
                        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>AI Assistant — follow up questions</h3>
                    </div>
                    <button onClick={onClose} style={closeButtonStyle}><X size={18} /></button>
                </div>

                <div style={contentStyle}>
                    {isLoadingQuestions ? (
                        <div style={centerStyle}>
                            <Loader2 size={32} className="animate-spin" style={{ color: '#3b82f6' }} />
                            <p style={{ marginTop: '12px', color: '#6b7280' }}>Thinking about your architecture...</p>
                        </div>
                    ) : step === 'questions' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            {questions.map((q, i) => (
                                <div key={q.id} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <p style={questionTextStyle}>{i + 1}. {q.text}</p>

                                    {q.type === 'text' ? (
                                        <textarea
                                            placeholder="Enter your response..."
                                            value={answers[q.id] || ''}
                                            onChange={(e) => handleTextChange(q.id, e.target.value)}
                                            style={textareaStyle}
                                        />
                                    ) : (
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                            {q.options?.map(opt => {
                                                const selected = q.type === 'multi-select'
                                                    ? (answers[q.id] || []).includes(opt)
                                                    : answers[q.id] === opt;
                                                return (
                                                    <button
                                                        key={opt}
                                                        onClick={() => handleToggleOption(q.id, opt, q.type === 'multi-select')}
                                                        style={optionButtonStyle(selected)}
                                                    >
                                                        <div style={checkboxStyle(selected, q.type === 'multi-select')}>
                                                            {selected && <Check size={10} strokeWidth={4} />}
                                                        </div>
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={centerStyle}>
                            <div style={pulseCircleStyle}><Sparkles size={40} /></div>
                            <h2 style={{ marginTop: '20px', marginBottom: '8px' }}>Generating your diagram</h2>
                            <p style={{ color: '#6b7280' }}>Applying architectural best practices...</p>
                        </div>
                    )}
                </div>

                <div style={footerStyle}>
                    <button onClick={onClose} style={secondaryButtonStyle}>Back</button>
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating || (step === 'questions' && Object.keys(answers).length === 0)}
                        style={primaryButtonStyle}
                    >
                        {isGenerating ? 'Generating...' : 'Generate'}
                        {!isGenerating && <ChevronRight size={18} />}
                    </button>
                </div>
            </div>

            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes pulse { 0% { transform: scale(0.95); opacity: 0.5; } 50% { transform: scale(1.05); opacity: 1; } 100% { transform: scale(0.95); opacity: 0.5; } }
                .animate-spin { animation: spin 1s linear infinite; }
            `}</style>
        </div>
    );
};

const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)'
};

const modalStyle: React.CSSProperties = {
    backgroundColor: 'white',
    width: '90%',
    maxWidth: '560px',
    borderRadius: '16px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
};

const headerStyle: React.CSSProperties = {
    padding: '16px 20px',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
};

const iconBadgeStyle: React.CSSProperties = {
    width: '24px',
    height: '24px',
    backgroundColor: '#eff6ff',
    color: '#3b82f6',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
};

const closeButtonStyle: React.CSSProperties = {
    background: 'none',
    border: 'none',
    color: '#9ca3af',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    transition: 'all 0.2s',
};

const contentStyle: React.CSSProperties = {
    padding: '24px 20px',
    maxHeight: '60vh',
    overflowY: 'auto'
};

const footerStyle: React.CSSProperties = {
    padding: '16px 20px',
    backgroundColor: '#f9fafb',
    borderTop: '1px solid #f3f4f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '12px'
};

const questionTextStyle: React.CSSProperties = {
    fontSize: '0.95rem',
    fontWeight: 600,
    color: '#111827',
    margin: 0
};

const textareaStyle: React.CSSProperties = {
    width: '100%',
    minHeight: '80px',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    fontSize: '0.9rem',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s',
};

const optionButtonStyle = (selected: boolean): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '8px',
    border: `1px solid ${selected ? '#3b82f6' : '#e5e7eb'}`,
    backgroundColor: selected ? '#eff6ff' : 'white',
    color: selected ? '#1d4ed8' : '#374151',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
});

const checkboxStyle = (selected: boolean, multi: boolean): React.CSSProperties => ({
    width: '14px',
    height: '14px',
    borderRadius: multi ? '3px' : '50%',
    border: `1px solid ${selected ? '#3b82f6' : '#d1d5db'}`,
    backgroundColor: selected ? '#3b82f6' : 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white'
});

const primaryButtonStyle: React.CSSProperties = {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontSize: '0.9rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
};

const secondaryButtonStyle: React.CSSProperties = {
    backgroundColor: 'white',
    color: '#374151',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '10px 20px',
    fontSize: '0.9rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
};

const centerStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 0'
};

const pulseCircleStyle: React.CSSProperties = {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    backgroundColor: '#eff6ff',
    color: '#3b82f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    animation: 'pulse 2s infinite'
};

export default AIAssistantModal;
