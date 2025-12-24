import { Share2, Command, Sparkles, Undo2, Redo2, Download, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useUIStore, type ViewMode } from '../../store/uiStore';

interface EditorHeaderProps {
    fileName?: string;
    onExport?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    canUndo?: boolean;
    canRedo?: boolean;
}

const EditorHeader = ({
    fileName = 'Untitled File',
    onExport,
    onUndo,
    onRedo,
    canUndo = false,
    canRedo = false
}: EditorHeaderProps) => {
    const { viewMode, setViewMode, toggleAISidebar, isAISidebarOpen } = useUIStore();
    const [isExportOpen, setIsExportOpen] = useState(false);

    const modes: { id: ViewMode; label: string }[] = [
        { id: 'document', label: 'Document' },
        { id: 'both', label: 'Both' },
        { id: 'canvas', label: 'Canvas' }
    ];

    return (
        <div style={{
            height: '56px',
            backgroundColor: 'white',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
            boxShadow: '0 1px 2px rgba(0, 0, 0, 0.03)',
            position: 'sticky',
            top: 0,
            zIndex: 50
        }}>
            {/* Left: Logo & File Name */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                    width: '32px',
                    height: '32px',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '1.1rem'
                }}>
                    A
                </div>
                <span style={{
                    fontSize: '0.95rem',
                    fontWeight: 500,
                    color: '#374151'
                }}>
                    {fileName}
                </span>
            </div>

            {/* Center: Mode Toggle */}
            <div style={{
                display: 'flex',
                gap: '4px',
                padding: '4px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
            }}>
                {modes.map(mode => (
                    <button
                        key={mode.id}
                        onClick={() => setViewMode(mode.id)}
                        style={{
                            padding: '6px 16px',
                            borderRadius: '6px',
                            border: 'none',
                            background: viewMode === mode.id ? 'white' : 'transparent',
                            color: viewMode === mode.id ? '#111827' : '#6b7280',
                            fontSize: '0.875rem',
                            fontWeight: viewMode === mode.id ? 600 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            boxShadow: viewMode === mode.id ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none'
                        }}
                        onMouseEnter={e => {
                            if (viewMode !== mode.id) {
                                e.currentTarget.style.backgroundColor = '#f3f4f6';
                            }
                        }}
                        onMouseLeave={e => {
                            if (viewMode !== mode.id) {
                                e.currentTarget.style.backgroundColor = 'transparent';
                            }
                        }}
                    >
                        {mode.label}
                    </button>
                ))}
            </div>

            {/* Right: Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Keyboard Shortcut Hint */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    border: '1px solid #e5e7eb'
                }}>
                    <Command size={12} />
                    <span>K</span>
                </div>

                {/* Undo / Redo */}
                <div style={{ display: 'flex', gap: '2px', backgroundColor: '#f9fafb', borderRadius: '6px', border: '1px solid #e5e7eb', padding: '2px' }}>
                    <button
                        onClick={onUndo}
                        disabled={!canUndo}
                        style={toolIconButtonStyle(canUndo)}
                        title="Undo (Ctrl+Z)"
                    >
                        <Undo2 size={16} />
                    </button>
                    <button
                        onClick={onRedo}
                        disabled={!canRedo}
                        style={toolIconButtonStyle(canRedo)}
                        title="Redo (Ctrl+Y)"
                    >
                        <Redo2 size={16} />
                    </button>
                </div>

                {/* Export Dropdown */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => setIsExportOpen(!isExportOpen)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'background 0.15s ease'
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2563eb'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3b82f6'}
                    >
                        <Download size={16} />
                        Export
                        <ChevronDown size={14} />
                    </button>
                    {isExportOpen && (
                        <div style={{
                            position: 'absolute', top: '100%', right: 0, marginTop: '8px',
                            backgroundColor: 'white', borderRadius: '8px', border: '1px solid #e5e7eb',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', minWidth: '160px', padding: '4px', zIndex: 100
                        }} onClick={() => setIsExportOpen(false)}>
                            <button onClick={onExport} style={dropdownItemStyle}>
                                <Download size={14} style={{ marginRight: '8px' }} /> Download as PNG
                            </button>
                            <button style={dropdownItemStyle} onClick={() => alert("Copied link to clipboard!")}>
                                <Share2 size={14} style={{ marginRight: '8px' }} /> Copy public link
                            </button>
                        </div>
                    )}
                </div>

                <div style={{
                    width: '1px',
                    height: '24px',
                    backgroundColor: '#e5e7eb',
                    margin: '0 4px'
                }} />

                <button
                    onClick={toggleAISidebar}
                    style={{
                        padding: '8px',
                        borderRadius: '6px',
                        border: 'none',
                        background: isAISidebarOpen ? '#eff6ff' : 'transparent',
                        color: isAISidebarOpen ? '#3b82f6' : '#6b7280',
                        cursor: 'pointer'
                    }}
                    title="AI Assistant"
                >
                    <Sparkles size={20} />
                </button>
            </div>
        </div>
    );
};

const toolIconButtonStyle = (enabled: boolean): React.CSSProperties => ({
    padding: '6px',
    background: 'transparent',
    border: 'none',
    color: enabled ? '#374151' : '#d1d5db',
    cursor: enabled ? 'pointer' : 'default',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
});

const dropdownItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    padding: '8px 12px',
    fontSize: '0.875rem',
    color: '#374151',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    borderRadius: '4px',
};

export default EditorHeader;
