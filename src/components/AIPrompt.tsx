import { useState, useEffect, useRef } from 'react';
import { Sparkles, ArrowRight, X } from 'lucide-react';

interface AIPromptProps {
    onGenerate?: (prompt: string) => void;
    isLoading?: boolean;
}

const AIPrompt = ({ onGenerate, isLoading }: AIPromptProps) => {
    const [value, setValue] = useState('');
    const [isVisible, setIsVisible] = useState(true);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleSubmit = () => {
        if (value.trim() && onGenerate && !isLoading) {
            onGenerate(value);
            setValue('');
        }
    };

    useEffect(() => {
        const handleFocusEvent = () => {
            setIsVisible(true);
            setTimeout(() => inputRef.current?.focus(), 50);
        };
        window.addEventListener('focus-ai-prompt', handleFocusEvent);
        return () => window.removeEventListener('focus-ai-prompt', handleFocusEvent);
    }, []);

    if (!isVisible) return null;

    return (
        <div style={{
            position: 'absolute',
            bottom: '2rem',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '90%',
            maxWidth: '600px',
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            padding: '8px 12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            zIndex: 100,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            borderBottom: '4px solid #3b82f6'
        }}>
            <div style={{
                color: '#3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: isLoading ? 'spin 1s linear infinite' : 'none'
            }}>
                <Sparkles size={20} fill={isLoading ? "none" : "#3b82f6"} />
            </div>

            <input
                ref={inputRef}
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={isLoading ? "Architecting your diagram..." : "AI Diagram: Ask for a 'microservices' or 'system' diagram..."}
                disabled={isLoading}
                style={{
                    flex: 1,
                    border: 'none',
                    outline: 'none',
                    fontSize: '15px',
                    fontWeight: 500,
                    backgroundColor: 'transparent',
                    color: '#1f2937'
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSubmit();
                    if (e.key === 'Escape') setIsVisible(false);
                }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {value && !isLoading && (
                    <button onClick={() => setValue('')} style={smallActionStyle}>
                        <X size={14} />
                    </button>
                )}
                <button
                    onClick={handleSubmit}
                    disabled={!value || isLoading}
                    style={{
                        background: isLoading ? '#f3f4f6' : '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: (!value || isLoading) ? 'default' : 'pointer',
                        opacity: (!value || isLoading) ? 0.4 : 1,
                        transition: 'all 0.2s',
                        boxShadow: value && !isLoading ? '0 4px 6px -1px rgba(59, 130, 246, 0.5)' : 'none'
                    }}
                >
                    <ArrowRight size={18} />
                </button>
            </div>

            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

const smallActionStyle: React.CSSProperties = {
    background: '#f3f4f6',
    border: 'none',
    borderRadius: '50%',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6b7280',
    cursor: 'pointer'
};

export default AIPrompt;
