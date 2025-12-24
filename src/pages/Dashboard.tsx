import { useNavigate } from 'react-router-dom';
import { useFileSystemStore } from '../store/fileSystemStore';
import { FileText, Trash2, Plus } from 'lucide-react';
import type { ArchitectFile } from '../types/models';

const Dashboard = () => {
  const navigate = useNavigate();
  const { files: fileItems, rootIds, createFile, deleteFile } = useFileSystemStore();

  const handleCreate = () => {
    const id = createFile('Untitled File');
    navigate(`/file/${id}`);
  };

  const files = rootIds.map(id => fileItems[id]).filter(item => item && item.type === 'architect') as ArchitectFile[];

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Dashboard</h1>
        <button
          onClick={handleCreate}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'hsl(var(--primary))',
            color: 'hsl(var(--primary-foreground))',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            fontSize: '1rem',
            cursor: 'pointer'
          }}>
          <Plus size={18} /> New File
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
        {files.map(file => (
          <div
            key={file.id}
            onClick={() => navigate(`/file/${file.id}`)}
            style={{
              border: '1px solid hsl(var(--border))',
              borderRadius: '12px',
              padding: '1.5rem',
              cursor: 'pointer',
              transition: 'transform 0.2s, box-shadow 0.2s',
              backgroundColor: 'hsl(var(--card))',
              color: 'hsl(var(--card-foreground))',
              position: 'relative'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))' }}>
                <FileText size={24} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '1.1rem' }}>{file.title}</div>
                <div style={{ fontSize: '0.875rem', color: 'hsl(var(--muted-foreground))' }}>
                  {new Date(file.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <button
              onClick={(e) => { e.stopPropagation(); deleteFile(file.id); }}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                color: 'hsl(var(--muted-foreground))',
                padding: '0.5rem',
                opacity: 0.6
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = 'hsl(var(--destructive))'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'hsl(var(--muted-foreground))'}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}

        {files.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: 'hsl(var(--muted-foreground))', border: '2px dashed hsl(var(--border))', borderRadius: '12px' }}>
            <p>No files yet. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
