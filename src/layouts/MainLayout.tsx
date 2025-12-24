import { Outlet } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';
import type { ViewMode } from '../store/uiStore';
import { Layout, Share2, Link, Keyboard } from 'lucide-react';

const MainLayout = () => {
    const { viewMode, setViewMode } = useUIStore();

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: '#f9fafb' }}>
            {/* Header */}
            <header style={{
                height: '56px',
                borderBottom: '1px solid #e5e7eb',
                backgroundColor: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 1rem',
                flexShrink: 0,
                zIndex: 50
            }}>
                {/* Left: Logo & File Info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', color: '#3b82f6' }}>
                        <Layout size={24} fill="currentColor" />
                        <span style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.5px', color: '#111827' }}>ASK<span style={{ color: '#3b82f6' }}>Architect</span></span>
                    </div>
                    <div style={{ height: '24px', width: '1px', background: '#e5e7eb' }}></div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 500, color: '#374151' }}>
                        Untitled File
                        <span style={{ fontSize: '0.75rem', color: '#9ca3af', marginLeft: '6px', fontWeight: 400 }}>/ Main</span>
                    </span>
                </div>

                {/* Center: Mode Toggle */}
                <div style={{ display: 'flex', backgroundColor: '#f3f4f6', padding: '4px', borderRadius: '8px' }}>
                    {(['document', 'both', 'canvas'] as ViewMode[]).map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            style={{
                                padding: '4px 12px',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                                borderRadius: '6px',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                backgroundColor: viewMode === mode ? '#ffffff' : 'transparent',
                                color: viewMode === mode ? '#111827' : '#6b7280',
                                boxShadow: viewMode === mode ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                            }}
                        >
                            {mode.charAt(0).toUpperCase() + mode.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Right: Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <button style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer' }} title="Shortcuts"><Keyboard size={18} /></button>
                    <button style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer' }} title="Copy Link"><Link size={18} /></button>
                    <button style={{
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '6px 12px',
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                    }}>
                        <Share2 size={16} />
                        Share
                    </button>

                    {/* User Avatar Placeholder */}
                    <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: '#ef4444', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600 }}>
                        R
                    </div>
                </div>
            </header >

            {/* Content Area */}
            < div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
                <Outlet />
            </div >
        </div >
    );
};

export default MainLayout;
