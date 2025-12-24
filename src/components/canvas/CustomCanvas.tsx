import { useEffect, useRef, useLayoutEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { CoreRenderer } from '../../engine/CoreRenderer';
import type { Point } from '../../engine/CoreRenderer';
import AIPrompt from '../AIPrompt';
import SelectionToolbar from './SelectionToolbar';
import * as LucideIcons from 'lucide-react';
import { BrandIcons } from './BrandIcons';

interface CustomCanvasProps {
    propNodes: any[];
    propEdges: any[];
    onGenerate: (prompt: string) => Promise<void>;
    isGenerating: boolean;
    onNodeAdd: (node: any) => void;
    activeTool: string;
    onEdgeAdd: (edge: { id: string, source: string, target: string }) => void;
    onNodeUpdate: (id: string, updates: any) => void;
    onDelete: (cls: { nodeIds: string[], edgeIds: string[] }) => void;
    onGroupNodes: (nodeIds: string[]) => void;
    onCopyNodes: (nodeIds: string[]) => void;
    viewport: { x: number, y: number, zoom: number };
    onViewportChange: (vp: { x: number, y: number, zoom: number }) => void;
    isLocked: boolean;
}

const CustomCanvas = forwardRef(({
    propNodes, propEdges, onGenerate, isGenerating, onNodeAdd,
    activeTool, onEdgeAdd, onNodeUpdate, onDelete,
    onGroupNodes, onCopyNodes, viewport, onViewportChange, isLocked
}: CustomCanvasProps, ref) => {

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rendererRef = useRef<CoreRenderer | null>(null);
    const frameIdRef = useRef<number>(0);
    const mousePosRef = useRef<{ x: number, y: number } | null>(null);

    const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
    const [selectedEdgeIds, setSelectedEdgeIds] = useState<string[]>([]);
    const [drawingState, setDrawingState] = useState<any>(null);
    const [isDraggingNode, setIsDraggingNode] = useState(false);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    const [marqueeRect, setMarqueeRect] = useState<{ start: { x: number, y: number }, end: { x: number, y: number } } | null>(null);
    const [currentPath, setCurrentPath] = useState<{ x: number, y: number }[]>([]);
    const [panningState, setPanningState] = useState<{ startMouse: { x: number, y: number }, startOffset: { x: number, y: number } } | null>(null);
    const [isSpacePressed, setIsSpacePressed] = useState(false);
    const dragStartPosRef = useRef<{ x: number, y: number } | null>(null);

    useImperativeHandle(ref, () => ({
        exportToPNG: () => {
            if (!canvasRef.current) return;
            const link = document.createElement('a');
            link.download = `architect-diagram-${Date.now()}.png`;
            link.href = canvasRef.current.toDataURL('image/png');
            link.click();
        }
    }));

    // Initialize Renderer
    useLayoutEffect(() => {
        if (canvasRef.current) {
            const renderer = new CoreRenderer(canvasRef.current);
            rendererRef.current = renderer;
            renderer.setTransform(viewport);
        }
    }, [viewport]);

    // Handle Resize
    useEffect(() => {
        const handleResize = () => rendererRef.current?.resize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Helper: Get Intersection point on node boundary
    const getIntersection = (node: any, target: { x: number, y: number }): Point => {
        const { x, y } = node.position;
        const w = node.data?.width || 180;
        const h = node.data?.height || 60;
        const cx = x + w / 2;
        const cy = y + h / 2;

        const dx = target.x - cx;
        const dy = target.y - cy;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (absDx === 0 && absDy === 0) return { x: cx, y: cy };

        const scaleX = (w / 2) / absDx;
        const scaleY = (h / 2) / absDy;
        const scale = Math.min(scaleX, scaleY);

        return {
            x: cx + dx * scale,
            y: cy + dy * scale
        };
    };

    const handleDeleteSelected = () => {
        onDelete({ nodeIds: selectedNodeIds, edgeIds: selectedEdgeIds });
        setSelectedNodeIds([]);
        setSelectedEdgeIds([]);
    };

    // Interaction Handlers
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const getMousePos = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            return { x: e.clientX - rect.left, y: e.clientY - rect.top };
        };

        const handleMouseDown = (e: MouseEvent) => {
            if (isLocked) return;
            const screenPos = getMousePos(e);
            mousePosRef.current = screenPos;
            const worldPos = rendererRef.current!.screenToWorld(screenPos.x, screenPos.y);

            // Panning check
            if (isSpacePressed || e.button === 1) {
                setPanningState({ startMouse: screenPos, startOffset: { x: viewport.x, y: viewport.y } });
                return;
            }

            // Tool-specific creation
            if (activeTool !== 'selection' && activeTool !== 'hand') {
                if (activeTool === 'line' || activeTool === 'connector') {
                    const nearNode = propNodes.find(n => {
                        const nx = n.position.x, ny = n.position.y, nw = n.data?.width || 180, nh = n.data?.height || 60;
                        return worldPos.x >= nx - 20 && worldPos.x <= nx + nw + 20 && worldPos.y >= ny - 20 && worldPos.y <= ny + nh + 20;
                    });
                    setDrawingState({
                        isDrawing: true, type: 'edge', sourceNodeId: nearNode?.id, startPos: worldPos, currentPos: worldPos
                    });
                } else if (activeTool === 'freedraw') {
                    setCurrentPath([worldPos]);
                    setDrawingState({ isDrawing: true, type: 'freedraw' });
                } else if (activeTool.startsWith('stamp:')) {
                    const stampData = activeTool.replace('stamp:', '');
                    let type = stampData;
                    let icon = undefined;
                    let url = undefined;

                    if (stampData.startsWith('icon:')) {
                        type = 'icon';
                        icon = stampData.replace('icon:', '');
                    } else if (stampData.startsWith('image:')) {
                        type = 'image';
                        url = stampData.replace('image:', '');
                    }

                    const defaultSize: Record<string, { w: number, h: number }> = {
                        icon: { w: 60, h: 60 },
                        image: { w: 300, h: 200 },
                        'device-frame': { w: 400, h: 600 },
                        figure: { w: 120, h: 180 },
                        comment: { w: 200, h: 100 }
                    };
                    const size = defaultSize[type] || { w: 180, h: 60 };

                    onNodeAdd({
                        type, position: worldPos, data: {
                            width: size.w, height: size.h,
                            label: (icon || url) ? '' : type,
                            icon, url
                        }
                    });
                } else {
                    setDrawingState({ isDrawing: true, type: activeTool, startPos: worldPos, currentPos: worldPos });
                }
                return;
            }

            // Hit detection for nodes
            let hitNode: any = null;
            for (let i = propNodes.length - 1; i >= 0; i--) {
                const n = propNodes[i];
                let nx = n.position.x;
                let ny = n.position.y;
                if (n.parentNode) {
                    const parent = propNodes.find(p => p.id === n.parentNode);
                    if (parent) {
                        nx += parent.position.x;
                        ny += parent.position.y;
                    }
                }
                const nw = n.data?.width || 180;
                const nh = n.data?.height || 60;
                if (worldPos.x >= nx && worldPos.x <= nx + nw && worldPos.y >= ny && worldPos.y <= ny + nh) {
                    hitNode = n;
                    break;
                }
            }

            if (hitNode) {
                if (!e.shiftKey && !selectedNodeIds.includes(hitNode.id)) {
                    setSelectedNodeIds([hitNode.id]);
                } else if (e.shiftKey) {
                    setSelectedNodeIds(prev => prev.includes(hitNode.id) ? prev.filter(id => id !== hitNode.id) : [...prev, hitNode.id]);
                }
                setSelectedEdgeIds([]);
                setIsDraggingNode(true);
                dragStartPosRef.current = worldPos;
                setDragOffset({ x: 0, y: 0 });
            } else {
                setSelectedNodeIds([]);
                setSelectedEdgeIds([]);
                setMarqueeRect({ start: worldPos, end: worldPos });
            }
        };

        const handleMouseMove = (e: MouseEvent) => {
            const screenPos = getMousePos(e);
            mousePosRef.current = screenPos;
            const worldPos = rendererRef.current!.screenToWorld(screenPos.x, screenPos.y);

            if (panningState) {
                const dx = screenPos.x - panningState.startMouse.x;
                const dy = screenPos.y - panningState.startMouse.y;
                onViewportChange({ ...viewport, x: panningState.startOffset.x + dx, y: panningState.startOffset.y + dy });
            } else if (isDraggingNode && dragStartPosRef.current) {
                const dx = worldPos.x - dragStartPosRef.current.x;
                const dy = worldPos.y - dragStartPosRef.current.y;
                setDragOffset({ x: dx, y: dy });
            } else if (drawingState?.isDrawing) {
                if (drawingState.type === 'freedraw') {
                    setCurrentPath(prev => [...prev, worldPos]);
                } else {
                    setDrawingState({ ...drawingState, currentPos: worldPos });
                }
            } else if (marqueeRect) {
                setMarqueeRect({ ...marqueeRect, end: worldPos });
            }
        };

        const handleMouseUp = (_e: MouseEvent) => {
            if (panningState) setPanningState(null);

            if (isDraggingNode) {
                selectedNodeIds.forEach(id => {
                    const n = propNodes.find(node => node.id === id);
                    if (n) {
                        onNodeUpdate(id, { position: { x: n.position.x + dragOffset.x, y: n.position.y + dragOffset.y } });
                    }
                });
                setIsDraggingNode(false);
                setDragOffset({ x: 0, y: 0 });
            }

            if (drawingState?.isDrawing) {
                if (drawingState.type === 'edge') {
                    const nearNode = propNodes.find(n => {
                        const nx = n.position.x, ny = n.position.y, nw = n.data?.width || 180, nh = n.data?.height || 60;
                        const p = drawingState.currentPos;
                        return p.x >= nx - 20 && p.x <= nx + nw + 20 && p.y >= ny - 20 && p.y <= ny + nh + 20;
                    });
                    if (drawingState.sourceNodeId && nearNode && drawingState.sourceNodeId !== nearNode.id) {
                        onEdgeAdd({ id: `edge-${Date.now()}`, source: drawingState.sourceNodeId, target: nearNode.id });
                    }
                } else if (drawingState.type === 'freedraw') {
                    onNodeAdd({ type: 'freedraw', position: currentPath[0], data: { points: currentPath } });
                    setCurrentPath([]);
                } else if (['rectangle', 'circle', 'ellipse', 'frame', 'comment', 'device-frame'].includes(drawingState.type)) {
                    const { startPos, currentPos } = drawingState;
                    const rect = { x: Math.min(startPos.x, currentPos.x), y: Math.min(startPos.y, currentPos.y), w: Math.max(10, Math.abs(currentPos.x - startPos.x)), h: Math.max(10, Math.abs(currentPos.y - startPos.y)) };
                    onNodeAdd({ type: drawingState.type, position: { x: rect.x, y: rect.y }, data: { width: rect.w, height: rect.h, label: '' } });
                }
                setDrawingState(null);
            }

            if (marqueeRect) {
                setMarqueeRect(null);
            }
        };

        canvas.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            canvas.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isLocked, viewport, activeTool, propNodes, propEdges, selectedNodeIds, selectedEdgeIds, isDraggingNode, dragOffset, drawingState, marqueeRect, currentPath, isSpacePressed, panningState, onNodeAdd, onEdgeAdd, onNodeUpdate, onViewportChange]);

    // Keyboard Shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') setIsSpacePressed(true);
            if (e.ctrlKey || e.metaKey) {
                if (e.key === '=') { e.preventDefault(); onViewportChange({ ...viewport, zoom: Math.min(5, viewport.zoom + 0.1) }); }
                if (e.key === '-') { e.preventDefault(); onViewportChange({ ...viewport, zoom: Math.max(0.1, viewport.zoom - 0.1) }); }
                if (e.key === '0') { e.preventDefault(); onViewportChange({ ...viewport, zoom: 1 }); }
            }
            if (e.key === 'Enter' && selectedNodeIds.length === 1 && !editingNodeId) {
                setEditingNodeId(selectedNodeIds[0]);
                e.preventDefault();
            }
            if ((e.key === 'Delete' || e.key === 'Backspace') && !editingNodeId) {
                handleDeleteSelected();
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') setIsSpacePressed(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [viewport, selectedNodeIds, editingNodeId, onViewportChange]);

    // Render Loop
    useEffect(() => {
        const renderer = rendererRef.current;
        if (!renderer) return;

        const loop = () => {
            renderer.clear();

            // Edges
            propEdges.forEach(edge => {
                const s = propNodes.find(n => n.id === edge.source);
                const t = propNodes.find(n => n.id === edge.target);
                if (s?.position && t?.position) {
                    const isSSelected = selectedNodeIds.includes(s.id);
                    const isTSelected = selectedNodeIds.includes(t.id);
                    const getPos = (n: any, isSel: boolean) => {
                        let { x, y } = n.position;
                        if (isSel && isDraggingNode) { x += dragOffset.x; y += dragOffset.y; }
                        return { x, y, width: n.data?.width || (n.type === 'icon' ? 60 : 180), height: n.data?.height || (n.type === 'icon' ? 60 : 60) };
                    };
                    const sPos = getPos(s, isSSelected);
                    const tPos = getPos(t, isTSelected);

                    // Simple Orthogonal Routing
                    const sp = { x: sPos.x + sPos.width / 2, y: sPos.y + sPos.height / 2 };
                    const tp = { x: tPos.x + tPos.width / 2, y: tPos.y + tPos.height / 2 };

                    const si = getIntersection({ position: { x: sPos.x, y: sPos.y }, data: { width: sPos.width, height: sPos.height } }, tp);
                    const ti = getIntersection({ position: { x: tPos.x, y: tPos.y }, data: { width: tPos.width, height: tPos.height } }, sp);

                    const midX = (si.x + ti.x) / 2;
                    const path = [si, { x: midX, y: si.y }, { x: midX, y: ti.y }, ti];

                    const isEdgeSelected = selectedEdgeIds.includes(edge.id);
                    renderer.polyline(path, isEdgeSelected ? '#3b82f6' : '#94a3b8', false, true, isEdgeSelected ? 2.5 : 1.2, true);
                }
            });

            // Ghost Edge
            if (drawingState?.isDrawing && drawingState.type === 'edge') {
                const { sourceNodeId, startPos, currentPos } = drawingState;
                if (sourceNodeId) {
                    const s = propNodes.find(n => n.id === sourceNodeId);
                    if (s) {
                        const sp = getIntersection(s, currentPos);
                        renderer.polyline([sp, currentPos], '#9ca3af', true, true, 1.5, true);
                    }
                } else {
                    renderer.polyline([startPos, currentPos], '#9ca3af', true, true, 1.5, true);
                }
            }

            // Nodes
            const sortedNodes = [...propNodes].sort((a, b) => {
                if (a.type === 'group' && b.type !== 'group') return -1;
                if (a.type !== 'group' && b.type === 'group') return 1;
                return 0;
            });

            sortedNodes.forEach(node => {
                const isSelected = selectedNodeIds.includes(node.id);
                let { x, y } = node.position;

                if (node.parentNode) {
                    const parent = propNodes.find(p => p.id === node.parentNode);
                    if (parent) {
                        x += parent.position.x;
                        y += parent.position.y;
                    }
                }

                let w = node.data?.width || (node.type === 'icon' ? 60 : 180);
                let h = node.data?.height || (node.type === 'icon' ? 60 : 60);
                if (isSelected && isDraggingNode) { x += dragOffset.x; y += dragOffset.y; }

                const color = node.data?.color || (node.type === 'group' ? 'rgba(59, 130, 246, 0.04)' : '#ffffff');
                const strokeColor = isSelected ? '#3b82f6' : '#e2e8f0';

                if (node.type === 'group') {
                    const borderColor = isSelected ? '#3b82f6' : '#94a3b8';
                    renderer.renderGroup(x, y, w, h, node.data?.label || 'Group', color, borderColor);
                } else if (node.type === 'icon' || node.type === 'image') {
                    // Rendered via DOM
                } else if (node.type === 'freedraw') {
                    if (node.data?.points) renderer.path(node.data.points, node.data.color || '#3b82f6', 2);
                } else if (node.type === 'circle' || node.type === 'ellipse') {
                    renderer.circle(x, y, w, h, color);
                } else if (node.type === 'diamond') {
                    renderer.diamond(x, y, w, h, color);
                } else if (node.type === 'cylinder') {
                    renderer.cylinder(x, y, w, h, color);
                } else if (node.type === 'cloud') {
                    renderer.cloud(x, y, w, h, color);
                } else if (node.type === 'comment') {
                    renderer.rect(x, y, w, h, '#fef3c7', 0, false, '#f59e0b', 1, true);
                    renderer.polyline([{ x: x + w - 15, y: y }, { x: x + w - 15, y: y + 15 }, { x: x + w, y: y + 15 }], '#f59e0b', false, false, 1, false);
                } else if (node.type === 'device-frame') {
                    renderer.rect(x, y, w, h, '#ffffff', 8, false, '#e2e8f0', 1, true);
                    renderer.rect(x, y, w, 32, '#f8fafc', 8, false, '#e2e8f0', 1, false);
                    [12, 28, 44].forEach(dx => renderer.circle(x + dx, y + 16, 8, 8, '#cbd5e1'));
                } else if (node.type === 'figure') {
                    const cx = x + w / 2, cy = y + h / 3;
                    renderer.circle(cx - 15, cy - 30, 30, 30, '#ffffff');
                    renderer.polyline([{ x: cx, y: cy }, { x: cx, y: cy + 40 }], strokeColor, false, false, 2, false);
                    renderer.polyline([{ x: cx - 20, y: cy + 15 }, { x: cx + 20, y: cy + 15 }], strokeColor, false, false, 2, false);
                    renderer.polyline([{ x: cx, y: cy + 40 }, { x: cx - 15, y: cy + 70 }], strokeColor, false, false, 2, false);
                    renderer.polyline([{ x: cx, y: cy + 40 }, { x: cx + 15, y: cy + 70 }], strokeColor, false, false, 2, false);
                } else {
                    renderer.rect(x, y, w, h, color, 8, false, strokeColor, isSelected ? 2 : 1, true);
                }

                if (node.data?.label && node.type !== 'group' && node.type !== 'icon' && node.type !== 'image') {
                    renderer.text(node.data.label, x + w / 2, y + h / 2, 13, '#1e293b', node.data.align || 'center');
                }
            });

            // Drawing Ghost Shapes
            if (drawingState?.isDrawing && ['rectangle', 'circle', 'frame', 'comment', 'device-frame'].includes(drawingState.type)) {
                const { startPos, currentPos } = drawingState;
                const rx = Math.min(startPos.x, currentPos.x), ry = Math.min(startPos.y, currentPos.y);
                const rw = Math.abs(currentPos.x - startPos.x), rh = Math.abs(currentPos.y - startPos.y);
                renderer.rect(rx, ry, rw, rh, 'rgba(59, 130, 246, 0.1)', 8, true, '#3b82f6', 1);
            }

            // Marquee
            if (marqueeRect) {
                const rx = Math.min(marqueeRect.start.x, marqueeRect.end.x), ry = Math.min(marqueeRect.start.y, marqueeRect.end.y);
                const rw = Math.abs(marqueeRect.end.x - marqueeRect.start.x), rh = Math.abs(marqueeRect.end.y - marqueeRect.start.y);
                renderer.rect(rx, ry, rw, rh, 'rgba(59, 130, 246, 0.05)', 0, false, '#3b82f6', 0.5);
            }

            frameIdRef.current = requestAnimationFrame(loop);
        };

        frameIdRef.current = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frameIdRef.current);
    }, [propNodes, propEdges, selectedNodeIds, selectedEdgeIds, isDraggingNode, dragOffset, drawingState, marqueeRect, currentPath]);

    const renderIconsAndImages = () => propNodes.map(node => {
        if ((node.type !== 'icon' && node.type !== 'image' && !node.data?.icon) || !node.position) return null;
        const isSelected = selectedNodeIds.includes(node.id);
        let { x, y } = node.position;

        if (node.parentNode) {
            const parent = propNodes.find(p => p.id === node.parentNode);
            if (parent) {
                x += parent.position.x;
                y += parent.position.y;
            }
        }

        let w = node.data.width || (node.type === 'icon' ? 60 : 300);
        let h = node.data.height || (node.type === 'icon' ? 60 : 200);
        if (isSelected && isDraggingNode) { x += dragOffset.x; y += dragOffset.y; }

        const k = rendererRef.current?.getTransform().k || 1;
        const sp = rendererRef.current?.worldToScreen(x, y) || { x, y };

        if (node.type === 'icon' || node.data?.icon) {
            const BrandIcon = BrandIcons[node.data.icon];
            return (
                <div key={node.id} style={{
                    position: 'absolute', left: sp.x, top: sp.y, width: w * k, height: h * k,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', color: '#4b5563'
                }}>
                    {BrandIcon ? (
                        <BrandIcon size={Math.min(w, h) * 0.6 * k} />
                    ) : (
                        (() => {
                            const iconName = node.data.icon;
                            const pascalName = iconName.charAt(0).toUpperCase() + iconName.slice(1);
                            const IconComponent = (LucideIcons as any)[pascalName] || (LucideIcons as any)[iconName] || LucideIcons.HelpCircle;
                            return <IconComponent size={Math.min(w, h) * 0.6 * k} strokeWidth={1.5} />;
                        })()
                    )}
                    {node.type === 'icon' && (
                        <div style={{ position: 'absolute', bottom: -24 * k, fontSize: `${11 * k}px`, color: '#4b5563', whiteSpace: 'nowrap', fontWeight: 500 }}>
                            {node.data.label}
                        </div>
                    )}
                </div>
            );
        } else if (node.type === 'image') {
            return (
                <div key={node.id} style={{
                    position: 'absolute', left: sp.x, top: sp.y, width: w * k, height: h * k,
                    border: isSelected ? '2px solid #3b82f6' : '1px solid #e2e8f0',
                    borderRadius: '4px', overflow: 'hidden', pointerEvents: 'none', background: '#f1f5f9'
                }}>
                    <img src={node.data.url} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Canvas element" />
                </div>
            );
        }
    });

    return (
        <div style={{ width: '100%', height: '100%', overflow: 'hidden', background: '#ffffff', position: 'relative' }}>
            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
            {renderIconsAndImages()}

            {editingNodeId && (
                <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                    {(() => {
                        const node = propNodes.find(n => n.id === editingNodeId);
                        if (!node || !rendererRef.current) return null;
                        let x = node.position.x;
                        let y = node.position.y;
                        if (node.parentNode) {
                            const parent = propNodes.find(p => p.id === node.parentNode);
                            if (parent) { x += parent.position.x; y += parent.position.y; }
                        }
                        const sp = rendererRef.current.worldToScreen(x, y);
                        const k = rendererRef.current.getTransform().k;
                        return (
                            <input
                                autoFocus
                                defaultValue={node.data.label}
                                onBlur={(e) => { onNodeUpdate(node.id, { label: e.target.value }); setEditingNodeId(null); }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') { onNodeUpdate(node.id, { label: (e.target as HTMLInputElement).value }); setEditingNodeId(null); }
                                    if (e.key === 'Escape') setEditingNodeId(null);
                                }}
                                style={{
                                    position: 'absolute', left: sp.x, top: sp.y,
                                    width: (node.data.width || 180) * k, height: (node.data.height || 60) * k,
                                    fontSize: `${14 * k}px`, textAlign: 'center', background: 'white', border: '2px solid #3b82f6', outline: 'none', pointerEvents: 'auto'
                                }}
                            />
                        );
                    })()}
                </div>
            )}

            {(selectedNodeIds.length > 0 || selectedEdgeIds.length > 0) && (
                <SelectionToolbar
                    selectedNodes={propNodes.filter(n => selectedNodeIds.includes(n.id))}
                    onUpdateNode={onNodeUpdate} onDelete={handleDeleteSelected}
                    onGroup={() => onGroupNodes(selectedNodeIds)} onCopy={() => onCopyNodes(selectedNodeIds)}
                />
            )}

            {selectedNodeIds.length === 0 && selectedEdgeIds.length === 0 && <AIPrompt onGenerate={onGenerate} isLoading={isGenerating} />}
        </div>
    );
});

export default CustomCanvas;
