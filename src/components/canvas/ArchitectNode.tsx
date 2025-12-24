import { Handle, Position, type NodeProps } from 'reactflow';
import * as LucideIcons from 'lucide-react';

const getIcon = (iconName: string) => {
    if (!iconName) return LucideIcons.Box;

    // Normalize: "arrow-right" -> "ArrowRight"
    const pascalName = iconName
        .split(/[-_]/)
        .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join('');

    // Try PascalCase (standard) or direct lookup
    // @ts-ignore - Dynamic lookup
    return LucideIcons[pascalName] || LucideIcons[iconName] || LucideIcons.Box;
};

const ArchitectNode = ({ data, selected }: NodeProps) => {
    const Icon = getIcon(data.icon);

    return (
        <div style={{
            padding: '8px 12px',
            borderRadius: '12px',
            border: selected ? '2px solid hsl(var(--primary))' : '1px solid #e1e4e8', // Thinner border
            backgroundColor: data.color || '#ffffff', // Use background color from data or white
            color: '#1f2937',
            minWidth: '140px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: selected ? '0 0 0 2px hsl(var(--primary)/0.2)' : '0 2px 4px rgba(0,0,0,0.05)',
            transition: 'all 0.1s ease-in-out',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif'
        }}>
            <Handle type="target" position={Position.Top} style={{ width: 8, height: 8, background: '#94a3b8' }} />
            <Handle type="target" position={Position.Left} style={{ width: 8, height: 8, background: '#94a3b8' }} />

            <div style={{
                color: '#334155',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <Icon size={20} strokeWidth={1.5} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontWeight: 600, color: '#0f172a' }}>
                    {data.label}
                </span>
                {data.subLabel && (
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                        {data.subLabel}
                    </span>
                )}
            </div>

            <Handle type="source" position={Position.Right} style={{ width: 8, height: 8, background: '#94a3b8' }} />
            <Handle type="source" position={Position.Bottom} style={{ width: 8, height: 8, background: '#94a3b8' }} />
        </div>
    );
};

export default ArchitectNode;
