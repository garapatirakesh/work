import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useFileSystemStore } from '../store/fileSystemStore';
import { useUIStore } from '../store/uiStore';
import { parseDSL, serializeToDSL } from '../utils/dslParser';
import { generateDiagram } from '../services/aiService';
import type { Node, Edge } from 'reactflow';

import EditorHeader from '../components/layout/EditorHeader';
import DocumentPane from '../components/layout/DocumentPane';
import CanvasPane from '../components/layout/CanvasPane';
import AISidebar from '../components/layout/AISidebar';
import AIAssistantModal from '../components/canvas/AIAssistantModal';

interface HistoryState {
    nodes: Node[];
    edges: Edge[];
    diagramCode: string;
    markdown: string;
}

const Editor = () => {
    const { fileId } = useParams();
    const file = useFileSystemStore(state => state.files[fileId || '']);
    const updateFileContent = useFileSystemStore(state => state.updateFileContent);
    const { viewMode, isAISidebarOpen, toggleAISidebar } = useUIStore();

    // State
    const [isGenerating, setIsGenerating] = useState(false);
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [metadata, setMetadata] = useState<any>({});
    const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: 1 });
    const [aiAssistant, setAiAssistant] = useState<{ isOpen: boolean, prompt: string }>({ isOpen: false, prompt: '' });
    const canvasRef = useRef<any>(null);

    // History State
    const [history, setHistory] = useState<HistoryState[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const isInternalUpdate = useRef(false);

    // Load initial diagram from file content - ONLY on mount or ID change
    useEffect(() => {
        if (file?.content?.diagram) {
            if (file.content.diagram.nodes && file.content.diagram.nodes.length > 0) {
                setNodes(file.content.diagram.nodes);
                setEdges(file.content.diagram.edges || []);
            } else if (file.content.diagramCode) {
                const { nodes: dslNodes, edges: dslEdges, metadata: dslMeta } = parseDSL(file.content.diagramCode);
                setNodes(dslNodes);
                setEdges(dslEdges);
                setMetadata(dslMeta);
            }
        }
    }, [fileId]); // Only trigger on fileId change to prevent sync loops with store updates

    const [markdown, setMarkdown] = useState('');
    const [diagramCode, setDiagramCode] = useState('');

    useEffect(() => {
        if (file) {
            setMarkdown(file.content.markdown);
            setDiagramCode(file.content.diagramCode);
        }
    }, [fileId]);

    const handleUpdateContent = (newContent: string) => {
        setMarkdown(newContent);
    };

    const handleUpdateDiagramCode = (newDsl: string) => {
        setDiagramCode(newDsl);
        const { nodes: dslNodes, edges: dslEdges, metadata: dslMeta } = parseDSL(newDsl);
        setNodes(dslNodes);
        setEdges(dslEdges);
        setMetadata(dslMeta || {});
    };

    const handleGenerateDiagram = async (prompt: string, answers?: any) => {
        if (!fileId) return;
        setIsGenerating(true);

        try {
            const result = await generateDiagram(prompt, answers);

            // Important: update store first
            updateFileContent(fileId, {
                diagramCode: result.dsl,
                diagram: { nodes: result.nodes, edges: result.edges }
            });

            setNodes(result.nodes);
            setEdges(result.edges);
            setDiagramCode(result.dsl);

            // If the AI generated metadata (titles, etc.), we should also sync that
            const { metadata: newMeta } = parseDSL(result.dsl);
            setMetadata(newMeta || {});

            // Reset viewport to see the new diagram
            setViewport({ x: 0, y: 0, zoom: 1 });

        } catch (error: any) {
            console.error("Failed to generate diagram:", error);
            alert(`Generation failed: ${error.message || "Unknown error"}`);
        } finally {
            setIsGenerating(false);
            setAiAssistant({ isOpen: false, prompt: '' });
        }
    };

    const triggerAiAssistant = async (prompt: string) => {
        setAiAssistant({ isOpen: true, prompt });
    };

    const handleClearCanvas = () => {
        if (!fileId) return;
        if (window.confirm("Are you sure you want to clear the entire canvas?")) {
            setNodes([]);
            setEdges([]);
            updateFileContent(fileId, {
                diagramCode: '',
                diagram: { nodes: [], edges: [] }
            });
        }
    };

    const handleNodeAdd = (newNode: any) => {
        const nodeWithId = { ...newNode, id: newNode.id || `node-${Date.now()}` };
        setNodes((nds) => nds.concat(nodeWithId));
    };

    const handleEdgeAdd = (newEdge: { id: string, source: string, target: string, label?: string }) => {
        setEdges((eds) => {
            const exists = eds.find(e => e.source === newEdge.source && e.target === newEdge.target);
            if (exists) return eds;
            return eds.concat({ ...newEdge, id: newEdge.id || `edge-${Date.now()}` });
        });
    };



    const handleNodeUpdate = (nodeId: string, updates: any) => {
        setNodes((nds) => nds.map(n => {
            if (n.id === nodeId) {
                const topLevelKeys = ['position', 'type', 'id'];
                const topLevelUpdates: any = {};
                const dataUpdates: any = {};

                Object.keys(updates).forEach(key => {
                    if (topLevelKeys.includes(key)) {
                        topLevelUpdates[key] = updates[key];
                    } else {
                        dataUpdates[key] = updates[key];
                    }
                });

                return {
                    ...n,
                    ...topLevelUpdates,
                    data: { ...n.data, ...dataUpdates }
                };
            }
            return n;
        }));
    };

    // Debounced Sync to Store
    useEffect(() => {
        if (!fileId) return;
        const timer = setTimeout(() => {
            const currentDsl = serializeToDSL(nodes, edges, metadata);
            const needsUpdate = file && (
                currentDsl !== file.content.diagramCode ||
                markdown !== file.content.markdown ||
                diagramCode !== file.content.diagramCode
            );

            if (needsUpdate) {
                // Determine which DSL to save: if we just typed in the editor, use diagramCode. 
                // If we moved things on canvas, use currentDsl.
                // To simplify: if they differ, the canvas usually wins unless it was a text edit.
                // But wait, if they differ it's because one was changed.

                // If user is editing text, diagramCode is newer.
                // If user moved canvas, currentDsl is newer.
                // Let's check if currentDsl matches previous nodes/edges state.

                const finalDsl = (diagramCode === file.content.diagramCode) ? currentDsl : diagramCode;
                if (finalDsl !== currentDsl) {
                    // This means the text editor has a manually typed DSL that hasn't been serialized yet.
                    // Or vice versa.
                }

                updateFileContent(fileId, {
                    diagram: { nodes, edges },
                    diagramCode: diagramCode === file.content.diagramCode ? currentDsl : diagramCode,
                    markdown: markdown
                });

                if (diagramCode === file.content.diagramCode) {
                    setDiagramCode(currentDsl);
                }
            }
        }, 800);
        return () => clearTimeout(timer);
    }, [nodes, edges, markdown, diagramCode, fileId, updateFileContent, file, metadata]);


    const handleDelete = (cls: { nodeIds: string[], edgeIds: string[] }) => {
        setNodes((nds) => nds.filter(n => !cls.nodeIds.includes(n.id)));
        setEdges((eds) => eds.filter(e => !cls.edgeIds.includes(e.id)));
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            const prevState = history[historyIndex - 1];
            isInternalUpdate.current = true;
            setNodes(prevState.nodes);
            setEdges(prevState.edges);
            setDiagramCode(prevState.diagramCode);
            setMarkdown(prevState.markdown);
            setHistoryIndex(historyIndex - 1);
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            const nextState = history[historyIndex + 1];
            isInternalUpdate.current = true;
            setNodes(nextState.nodes);
            setEdges(nextState.edges);
            setDiagramCode(nextState.diagramCode);
            setMarkdown(nextState.markdown);
            setHistoryIndex(historyIndex + 1);
        }
    };

    const handleExport = () => {
        canvasRef.current?.exportToPNG?.();
    };

    // History Tracking
    useEffect(() => {
        if (isInternalUpdate.current) {
            isInternalUpdate.current = false;
            return;
        }

        const currentState = { nodes, edges, diagramCode, markdown };
        const timer = setTimeout(() => {
            setHistory(prev => {
                const newHistory = prev.slice(0, historyIndex + 1);
                // Only push if different from last
                const last = newHistory[newHistory.length - 1];
                if (last && JSON.stringify(last) === JSON.stringify(currentState)) return prev;

                const updated = [...newHistory, currentState].slice(-50); // Keep last 50
                setHistoryIndex(updated.length - 1);
                return updated;
            });
        }, 500);

        return () => clearTimeout(timer);
    }, [nodes, edges, diagramCode, markdown]);

    useEffect(() => {
        const handleKeys = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
                e.preventDefault();
                if (e.shiftKey) handleRedo();
                else handleUndo();
            }
            if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
                e.preventDefault();
                handleRedo();
            }
        };
        window.addEventListener('keydown', handleKeys);
        return () => window.removeEventListener('keydown', handleKeys);
    }, [history, historyIndex]);

    if (!file) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>File not found</div>;
    }

    const renderDocument = () => (
        <DocumentPane
            markdown={markdown}
            diagramCode={diagramCode}
            onChange={handleUpdateContent}
            onDiagramCodeChange={handleUpdateDiagramCode}
            title={file?.title}
        />
    );

    const handleGroupNodes = (nodeIds: string[]) => {
        if (!fileId || nodeIds.length < 2) return;
        const selectedNodes = nodes.filter(n => nodeIds.includes(n.id));

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        selectedNodes.forEach(n => {
            minX = Math.min(minX, n.position.x);
            minY = Math.min(minY, n.position.y);
            maxX = Math.max(maxX, n.position.x + (n.data?.width || 180));
            maxY = Math.max(maxY, n.position.y + (n.data?.height || 60));
        });

        const padding = 20;
        const groupNode = {
            id: `group-${Date.now()}`,
            type: 'group',
            position: { x: minX - padding, y: minY - padding },
            data: {
                label: 'New Group',
                width: (maxX - minX) + padding * 2,
                height: (maxY - minY) + padding * 2,
                color: 'rgba(0, 0, 0, 0.05)'
            }
        };

        setNodes(nds => [groupNode, ...nds]);
    };

    const handleCopyNodes = (nodeIds: string[]) => {
        if (!fileId) return;
        const selectedNodes = nodes.filter(n => nodeIds.includes(n.id));
        const offset = 20;

        const newNodes = selectedNodes.map(n => ({
            ...n,
            id: `${n.id}-copy-${Date.now()}`,
            position: { x: n.position.x + offset, y: n.position.y + offset }
        }));

        setNodes(nds => [...nds, ...newNodes]);
    };

    const renderCanvas = (ref?: any) => (
        <CanvasPane
            ref={ref}
            propNodes={nodes}
            propEdges={edges}
            onGenerate={triggerAiAssistant}
            isGenerating={isGenerating}
            onNodeAdd={handleNodeAdd}
            onEdgeAdd={handleEdgeAdd}
            onNodeUpdate={handleNodeUpdate}
            onDelete={handleDelete}
            onClearCanvas={handleClearCanvas}
            onGroupNodes={handleGroupNodes}
            onCopyNodes={handleCopyNodes}
            viewport={viewport}
            onViewportChange={setViewport}
            diagramCode={diagramCode}
            onDiagramCodeChange={handleUpdateDiagramCode}
        />
    );

    return (
        <div style={{ height: '100vh', width: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: 'white' }}>
            <EditorHeader
                fileName={file.title}
                onExport={handleExport}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
            />

            <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
                    {viewMode === 'document' && renderDocument()}
                    {viewMode === 'canvas' && renderCanvas(canvasRef)}
                    {viewMode === 'both' && (
                        <div style={{ display: 'flex', flexDirection: 'row', height: '100%', width: '100%' }}>
                            <div style={{ width: '40%', height: '100%', overflow: 'hidden', borderRight: '1px solid #e5e7eb' }}>
                                {renderDocument()}
                            </div>
                            <div style={{ flex: 1, height: '100%', overflow: 'hidden' }}>
                                {renderCanvas(canvasRef)}
                            </div>
                        </div>
                    )}
                </div>

                <AISidebar
                    isOpen={isAISidebarOpen}
                    onClose={toggleAISidebar}
                    onGenerate={handleGenerateDiagram}
                    isLoading={isGenerating}
                    diagramCode={diagramCode}
                />
            </div>

            <AIAssistantModal
                isOpen={aiAssistant.isOpen}
                onClose={() => setAiAssistant({ isOpen: false, prompt: '' })}
                initialPrompt={aiAssistant.prompt}
                onGenerate={handleGenerateDiagram}
                isGenerating={isGenerating}
            />
        </div>
    );
};

export default Editor;
