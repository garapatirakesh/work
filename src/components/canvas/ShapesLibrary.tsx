import {
    Square, Database, Server, Smartphone, Globe, Cloud, HardDrive, File, Box,
    Cpu, Laptop, Network, Shield, User, Users, Lock, Radio
} from 'lucide-react';
import { useState } from 'react';

const colors = [
    '#ffffff', // White
    '#eff6ff', // Blue-50
    '#f0fdf4', // Green-50
    '#fef2f2', // Red-50
    '#fff7ed', // Orange-50
    '#f5f3ff', // Violet-50
    '#ecfdf5', // Emerald
    '#fafafa', // Gray
];

const categories = {
    general: [
        { type: 'box', icon: Square, label: 'Box' },
        { type: 'text', icon: File, label: 'Note' },
        { type: 'user', icon: User, label: 'User' },
    ],
    tech: [
        { type: 'database', icon: Database, label: 'DB' },
        { type: 'server', icon: Server, label: 'Server' },
        { type: 'cloud', icon: Cloud, label: 'Cloud' },
        { type: 'globe', icon: Globe, label: 'Web' },
        { type: 'laptop', icon: Laptop, label: 'Client' },
        { type: 'mobile', icon: Smartphone, label: 'Mobile' },
    ],
    network: [
        { type: 'router', icon: Network, label: 'Router' },
        { type: 'firewall', icon: Shield, label: 'Firewall' },
        { type: 'lock', icon: Lock, label: 'Auth' },
    ]
};

const ShapesLibrary = () => {
    const [selectedColor, setSelectedColor] = useState('#ffffff');

    const handleDragStart = (e: React.DragEvent, type: string) => {
        // Pass both type and color in JSON
        const payload = JSON.stringify({ type, color: selectedColor });
        e.dataTransfer.setData('application/eraser-shape', payload);
        e.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div style={{
            /* Removed absolute pos to fit in CanvasPane Sidebar */
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            height: '100%',
            overflowY: 'auto'
        }}>
            {/* Color Picker */}
            <div>
                <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '0.5rem' }}>
                    COLORS
                </span>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px' }}>
                    {colors.map(c => (
                        <div
                            key={c}
                            onClick={() => setSelectedColor(c)}
                            style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '4px',
                                backgroundColor: c,
                                border: selectedColor === c ? '2px solid hsl(var(--primary))' : '1px solid #e2e8f0',
                                cursor: 'pointer'
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* Shape Categories */}
            {Object.entries(categories).map(([cat, items]) => (
                <div key={cat}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', display: 'block', marginBottom: '0.5rem' }}>
                        {cat}
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                        {items.map((shape) => (
                            <div
                                key={shape.type}
                                draggable
                                onDragStart={(e) => handleDragStart(e, shape.type)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '8px',
                                    borderRadius: '6px',
                                    cursor: 'grab',
                                    backgroundColor: 'hsl(var(--background))',
                                    border: '1px solid transparent',
                                    width: '100%',
                                    aspectRatio: '1/1'
                                }}
                                title={shape.label}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'hsl(var(--border))'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
                            >
                                <shape.icon size={20} strokeWidth={1.5} color="hsl(var(--foreground))" />
                                <span style={{ fontSize: '0.6rem', marginTop: '4px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>{shape.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ShapesLibrary;
