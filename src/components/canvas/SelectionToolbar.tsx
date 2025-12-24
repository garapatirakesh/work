import React, { useState } from 'react';
import {
    Shapes,
    Type,
    MoreHorizontal,
    MessageSquare,
    Trash2,
    Copy,
    Layers,
    ExternalLink,
    ChevronDown
} from 'lucide-react';

interface SelectionToolbarProps {
    selectedNodes: any[];
    onUpdateNode: (id: string, updates: any) => void;
    onDelete: () => void;
    onGroup: () => void;
    onCopy: () => void;
}

const SelectionToolbar = ({ selectedNodes, onUpdateNode, onDelete, onGroup, onCopy }: SelectionToolbarProps) => {
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const [isColorOpen, setIsColorOpen] = useState(false);
    const [isShapeOpen, setIsShapeOpen] = useState(false);
    const [isAlignOpen, setIsAlignOpen] = useState(false);

    const hasNodes = selectedNodes.length > 0;
    if (selectedNodes.length === 0) {
        // We still render the toolbar for edges even if nodes are empty
        // The parent determines when to show this toolbar.
    }

    const mainNode = hasNodes ? selectedNodes[0] : null;
    const colors = [
        { name: 'white', bg: '#ffffff', text: '#374151' },
        { name: 'blue', bg: '#eff6ff', border: '#bfdbfe' },
        { name: 'red', bg: '#fef2f2', border: '#fecaca' },
        { name: 'green', bg: '#f0fdf4', border: '#bbf7d0' },
        { name: 'yellow', bg: '#fffbeb', border: '#fef3c7' },
        { name: 'purple', bg: '#f5f3ff', border: '#ddd6fe' },
        { name: 'gray', bg: '#f9fafb', border: '#e5e7eb' },
    ];

    const shapes = [
        { id: 'rectangle', label: 'Rectangle' },
        { id: 'circle', label: 'Circle' },
        { id: 'diamond', label: 'Diamond' },
        { id: 'triangle', label: 'Triangle' },
        { id: 'cylinder', label: 'Cylinder' },
        { id: 'cloud', label: 'Cloud' },
    ];

    const handleColorSelect = (color: string) => {
        selectedNodes.forEach(node => onUpdateNode(node.id, { color }));
        setIsColorOpen(false);
    };

    const handleShapeSelect = (type: string) => {
        selectedNodes.forEach(node => onUpdateNode(node.id, { type }));
        setIsShapeOpen(false);
    };

    const handleAlignSelect = (align: string) => {
        selectedNodes.forEach(node => onUpdateNode(node.id, { align }));
        setIsAlignOpen(false);
    };

    return (
        <div
            style={{
                position: 'absolute',
                left: '50%',
                bottom: '12px',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                border: '1px solid #e5e7eb',
                padding: '4px',
                zIndex: 1000,
                gap: '2px',
                pointerEvents: 'auto'
            }}
            onClick={e => e.stopPropagation()}
        >
            {/* Shape Toggle */}
            {hasNodes && (
                <>
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setIsShapeOpen(!isShapeOpen)}
                            style={buttonStyle}
                            title="Change Shape"
                        >
                            <Shapes size={18} />
                            <ChevronDown size={12} />
                        </button>
                        {isShapeOpen && (
                            <div style={dropdownStyle}>
                                {shapes.map(s => (
                                    <button
                                        key={s.id}
                                        onClick={() => handleShapeSelect(s.id)}
                                        style={{
                                            ...dropdownItemStyle,
                                            backgroundColor: (mainNode?.type === s.id) ? '#f3f4f6' : 'transparent'
                                        }}
                                    >
                                        {s.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <Divider />

                    {/* Color Picker */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setIsColorOpen(!isColorOpen)}
                            style={buttonStyle}
                            title="Fill Color"
                        >
                            <div style={{
                                width: '18px',
                                height: '18px',
                                borderRadius: '4px',
                                backgroundColor: mainNode?.data?.color || '#ffffff',
                                border: '1px solid #d1d5db'
                            }} />
                            <ChevronDown size={12} />
                        </button>
                        {isColorOpen && (
                            <div style={{ ...dropdownStyle, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', padding: '8px' }}>
                                {colors.map(c => (
                                    <button
                                        key={c.bg}
                                        onClick={() => handleColorSelect(c.bg)}
                                        style={{
                                            width: '24px',
                                            height: '24px',
                                            borderRadius: '50%',
                                            backgroundColor: c.bg,
                                            border: mainNode?.data?.color === c.bg ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                                            cursor: 'pointer'
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <Divider />

                    {/* Text Alignment */}
                    <div style={{ position: 'relative' }}>
                        <button
                            onClick={() => setIsAlignOpen(!isAlignOpen)}
                            style={buttonStyle}
                            title="Text Alignment"
                        >
                            <Type size={18} />
                            <ChevronDown size={12} />
                        </button>
                        {isAlignOpen && (
                            <div style={dropdownStyle}>
                                <button style={dropdownItemStyle} onClick={() => handleAlignSelect('left')}>Left</button>
                                <button style={dropdownItemStyle} onClick={() => handleAlignSelect('center')}>Center</button>
                                <button style={dropdownItemStyle} onClick={() => handleAlignSelect('right')}>Right</button>
                            </div>
                        )}
                    </div>

                    <Divider />
                </>
            )}

            {/* Comment (Mocked) */}
            <button style={buttonStyle} title="Add Comment">
                <MessageSquare size={18} />
            </button>

            <Divider />

            {/* More Actions */}
            <div style={{ position: 'relative' }}>
                <button
                    onClick={() => setIsMoreOpen(!isMoreOpen)}
                    style={buttonStyle}
                    title="More actions"
                >
                    <MoreHorizontal size={18} />
                </button>
                {isMoreOpen && (
                    <div style={{ ...dropdownStyle, width: '180px' }}>
                        {hasNodes && (
                            <>
                                <button style={dropdownItemStyle} onClick={() => { onCopy(); setIsMoreOpen(false); }}>
                                    <Copy size={14} style={{ marginRight: '8px' }} /> Copy selection
                                </button>
                                <button style={dropdownItemStyle} onClick={() => { onGroup(); setIsMoreOpen(false); }}>
                                    <Layers size={14} style={{ marginRight: '8px' }} /> Group selection
                                </button>
                                <button style={dropdownItemStyle} onClick={() => { }}>
                                    <ExternalLink size={14} style={{ marginRight: '8px' }} /> Export selection
                                </button>
                                <div style={{ height: '1px', backgroundColor: '#e5e7eb', margin: '4px 0' }} />
                            </>
                        )}
                        <button
                            style={{ ...dropdownItemStyle, color: '#ef4444' }}
                            onClick={() => {
                                onDelete();
                                setIsMoreOpen(false);
                            }}
                        >
                            <Trash2 size={14} style={{ marginRight: '8px' }} /> Delete
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const Divider = () => <div style={{ width: '1px', height: '20px', backgroundColor: '#e5e7eb', margin: '0 2px' }} />;

const buttonStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '6px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: 'transparent',
    color: '#4b5563',
    cursor: 'pointer',
    transition: 'background-color 0.15s'
};

const dropdownStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginBottom: '8px',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    border: '1px solid #e5e7eb',
    padding: '4px',
    minWidth: '120px',
    display: 'flex',
    flexDirection: 'column'
};

const dropdownItemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    fontSize: '13px',
    color: '#374151',
    border: 'none',
    backgroundColor: 'transparent',
    textAlign: 'left',
    cursor: 'pointer',
    borderRadius: '4px',
    width: '100%'
};

export default SelectionToolbar;
