import { create } from 'zustand';
import type { ArchitectFile } from '../types/models';

interface FileSystemState {
    files: Record<string, ArchitectFile>;
    rootIds: string[];
    getFile: (id: string) => ArchitectFile | undefined;
    createFile: (title: string, parentId?: string | null) => string;
    updateFileContent: (id: string, content: Partial<ArchitectFile['content']>) => void;
    deleteFile: (id: string) => void;
}

export const useFileSystemStore = create<FileSystemState>((set, get) => ({
    files: {
        'demo-1': {
            id: 'demo-1',
            parentId: null,
            title: 'Welcome to ASK Architect',
            type: 'architect',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            content: {
                markdown: '# Welcome\n\nThis is your new workspace.',
                diagramCode: 'API [server] { label: "API", color: "#eff6ff" }\nDB [database] { label: "Database", color: "#fff1f2" }\nAPI > DB',
                diagram: { nodes: [], edges: [] }
            }
        }
    },
    rootIds: ['demo-1'],

    getFile: (id: string) => {
        return get().files[id];
    },

    createFile: (title: string, parentId: string | null = null) => {
        const id = `file-${Date.now()}`;
        const newFile: ArchitectFile = {
            id,
            parentId,
            title,
            type: 'architect',
            createdAt: Date.now(),
            updatedAt: Date.now(),
            content: {
                markdown: '',
                diagramCode: '',
                diagram: { nodes: [], edges: [] }
            }
        };
        set((state) => ({
            files: { ...state.files, [id]: newFile },
            rootIds: parentId === null ? [...state.rootIds, id] : state.rootIds
        }));
        return id;
    },

    updateFileContent: (id: string, contentUpdate: Partial<ArchitectFile['content']>) => {
        set((state) => {
            const file = state.files[id];
            if (!file) return state;
            return {
                files: {
                    ...state.files,
                    [id]: {
                        ...file,
                        updatedAt: Date.now(),
                        content: {
                            ...file.content,
                            ...contentUpdate
                        }
                    }
                }
            };
        });
    },

    deleteFile: (id: string) => {
        set((state) => {
            const newFiles = { ...state.files };
            delete newFiles[id];
            return {
                files: newFiles,
                rootIds: state.rootIds.filter((rootId) => rootId !== id)
            };
        });
    }
}));
