export type FileType = 'architect' | 'folder';

export interface ArchitectFile {
    id: string;
    parentId: string | null; // null if in root
    title: string;
    type: 'architect';
    createdAt: number;
    updatedAt: number;
    content: {
        markdown: string;
        diagramCode: string; // DSL for diagram
        diagram: any; // Using any for now, will replace with ReactFlow types later
    };
}

export interface ArchitectFolder {
    id: string;
    parentId: string | null;
    title: string;
    type: 'folder';
    createdAt: number;
    updatedAt: number;
    children: string[]; // IDs of children
}

export type FileSystemItem = ArchitectFile | ArchitectFolder;
