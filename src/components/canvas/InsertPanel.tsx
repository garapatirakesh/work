import { useRef, useEffect, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import {
    Box,
    Image as ImageIcon,
    Square,
    Circle,
    Diamond,
    Triangle,
    Cloud,
    Database,
    Search,
    ChevronRight,
    Sparkles,
    Code2,
    Smile,
    Smartphone
} from 'lucide-react';

interface InsertPanelProps {
    isOpen: boolean;
    onClose: () => void;
    anchorPosition: { x: number; y: number };
    onInsert: (type: string) => void;
}

const InsertPanel = ({ isOpen, onClose, anchorPosition, onInsert }: InsertPanelProps) => {
    const panelRef = useRef<HTMLDivElement>(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Reset search on open
    useEffect(() => {
        if (isOpen) setSearchQuery('');
    }, [isOpen]);

    // Handle Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    const categories = [
        { id: 'ai-diagram', icon: Sparkles, title: 'AI Diagram', desc: 'Generate diagram with natural language.', color: '#ec4899' },
        { id: 'diagram-code', icon: Code2, title: 'Diagram as Code', desc: 'Create diagrams using code.', color: '#3b82f6' },
        { id: 'shape', icon: Square, title: 'Shape Catalog', desc: 'Explore our various shapes.', color: '#10b981' },
        { id: 'icon', icon: Smile, title: 'Icon Library', desc: '250+ icons available.', color: '#8b5cf6' },
        { id: 'device-frame', icon: Smartphone, title: 'Device Frame', desc: 'Phone, tablet, browser frames.', color: '#6366f1' },
    ];

    const bottomActions = [
        { id: 'figure', icon: Box, label: 'Figure' },
        { id: 'code-block', icon: Code2, label: 'Code Block' },
        { id: 'image', icon: ImageIcon, label: 'Image' },
    ];

    const filteredCategories = categories.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.desc.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const shapes = [
        { id: 'rectangle', icon: Square, label: 'Rect' },
        { id: 'circle', icon: Circle, label: 'Circle' },
        { id: 'diamond', icon: Diamond, label: 'Diamond' },
        { id: 'triangle', icon: Triangle, label: 'Triangle' },
        { id: 'cloud', icon: Cloud, label: 'Cloud' },
        { id: 'cylinder', icon: Database, label: 'Cylinder' },
    ];

    // Filter icons
    const allIcons = Object.keys(LucideIcons).filter(k =>
        k !== 'createLucideIcon' &&
        k !== 'default' &&
        k !== 'icons' &&
        k.toLowerCase().includes(searchQuery.toLowerCase())
    ).sort();

    // Cap at 100 for perf if no search, else show all matches
    const displayIcons = searchQuery ? allIcons : allIcons.slice(0, 80);

    return (
        <>
            {/* Backdrop Overlay */}
            <div onClick={onClose} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.2)', zIndex: 999 }} />

            {/* Panel Card */}
            <div
                ref={panelRef}
                style={{
                    position: 'fixed',
                    left: `${anchorPosition.x}px`,
                    top: `${anchorPosition.y}px`,
                    width: '420px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                    overflow: 'hidden',
                    zIndex: 1000,
                    display: 'flex',
                    flexDirection: 'column',
                    maxHeight: '80vh',
                    border: '1px solid #e5e7eb'
                }}
            >
                {/* Search Header */}
                <div style={{ padding: '16px', borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#f9fafb', borderRadius: '8px', padding: '10px 12px', border: '1px solid #e5e7eb' }}>
                        <Search size={18} color="#9ca3af" />
                        <input
                            type="text"
                            placeholder="Insert item..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                            style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: '0.95rem', width: '100%', color: '#374151' }}
                        />
                    </div>
                </div>

                {/* Content */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>

                    {/* Cloud Integrations */}
                    {!searchQuery && (
                        <div style={{ padding: '0 16px 16px 16px', borderBottom: '1px solid #f3f4f6' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', padding: '12px 0 8px 0', letterSpacing: '0.05em' }}>
                                Cloud Integrations
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                                {[
                                    { id: 'aws', label: 'AWS', color: '#FF9900' },
                                    { id: 'azure', label: 'Azure', color: '#0089D6' },
                                    { id: 'gcp', label: 'GCP', color: '#4285F4' }
                                ].map(c => (
                                    <button
                                        key={c.id}
                                        onClick={() => { onInsert(`icon:${c.id}`); onClose(); }}
                                        style={{
                                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                                            padding: '12px 8px', border: '1px solid #e5e7eb', borderRadius: '8px',
                                            background: 'white', cursor: 'pointer', transition: 'all 0.1s'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = c.color; e.currentTarget.style.backgroundColor = `${c.color}10`; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.backgroundColor = 'white'; }}
                                    >
                                        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: c.color }}>{c.id.toUpperCase()}</div>
                                        <span style={{ fontSize: '10px', color: '#6b7280', fontWeight: 600 }}>{c.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Shapes Grid */}
                    {!searchQuery && (
                        <div style={{ padding: '0 16px 16px 16px', borderBottom: '1px solid #f3f4f6' }}>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', padding: '12px 0 8px 0', letterSpacing: '0.05em' }}>
                                Shapes
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px' }}>
                                {shapes.map(s => (
                                    <button
                                        key={s.id}
                                        onClick={() => { onInsert(s.id); onClose(); }}
                                        draggable={true}
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData('application/eraser-shape', JSON.stringify({ type: s.id, color: '#eff6ff' }));
                                        }}
                                        style={{
                                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                                            padding: '8px 4px', border: '1px solid #e5e7eb', borderRadius: '8px',
                                            background: 'white', cursor: 'pointer', transition: 'all 0.1s'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.backgroundColor = '#eff6ff'; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.backgroundColor = 'white'; }}
                                    >
                                        <s.icon size={20} color="#4b5563" />
                                        <span style={{ fontSize: '10px', color: '#6b7280' }}>{s.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Icons Grid */}
                    <div style={{ padding: '0 16px', borderBottom: '1px solid #f3f4f6' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', padding: '12px 0 8px 0', letterSpacing: '0.05em' }}>
                            General Icons ({displayIcons.length})
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', paddingBottom: '16px' }}>
                            {displayIcons.map(iconName => {
                                const IconComponent = (LucideIcons as any)[iconName];
                                if (!IconComponent) return null;
                                return (
                                    <button
                                        key={iconName}
                                        onClick={() => { onInsert(`icon:${iconName}`); onClose(); }}
                                        draggable={true}
                                        onDragStart={(e) => {
                                            e.dataTransfer.setData('application/eraser-shape', JSON.stringify({
                                                type: 'icon',
                                                icon: iconName,
                                                color: '#ffffff'
                                            }));
                                        }}
                                        title={iconName}
                                        style={{
                                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                                            padding: '8px 4px', border: '1px solid #e5e7eb', borderRadius: '8px',
                                            background: 'white', cursor: 'pointer', transition: 'all 0.1s'
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#8b5cf6'; e.currentTarget.style.backgroundColor = '#f5f3ff'; }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.backgroundColor = 'white'; }}
                                    >
                                        <IconComponent size={20} color="#4b5563" />
                                        <span style={{ fontSize: '9px', color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                                            {iconName}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {!searchQuery && (
                        <>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', padding: '8px 24px', letterSpacing: '0.05em' }}>
                                Categories
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {filteredCategories.map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => { onInsert(item.id); onClose(); }}
                                        style={{
                                            display: 'flex', alignItems: 'center', gap: '16px', padding: '12px 24px',
                                            border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', transition: 'background 0.1s'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: `${item.color}15`, color: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <item.icon size={20} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontSize: '0.95rem', fontWeight: 500, color: '#1f2937' }}>{item.title}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{item.desc}</div>
                                        </div>
                                        <ChevronRight size={16} color="#d1d5db" />
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Bottom Quick Actions */}
                <div style={{ display: 'flex', borderTop: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
                    {bottomActions.map((action, index) => (
                        <button
                            key={action.id}
                            onClick={() => { onInsert(action.id); onClose(); }}
                            style={{
                                flex: 1, padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                                border: 'none', background: 'transparent', cursor: 'pointer',
                                borderRight: index < bottomActions.length - 1 ? '1px solid #e5e7eb' : 'none',
                                transition: 'background 0.1s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                            <action.icon size={20} color="#4b5563" />
                            <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#374151' }}>{action.label}</span>
                        </button>
                    ))}
                </div>
            </div>
        </>
    );
};

export default InsertPanel;
