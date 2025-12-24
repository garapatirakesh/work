import type { Node, Edge } from 'reactflow';

export interface DiagramMetadata {
    title?: string;
    description?: string;
    type?: string;
    theme?: string;
}

export interface ParsedDiagram {
    metadata: DiagramMetadata;
    nodes: Node[];
    edges: Edge[];
}

export interface ParseError {
    line: number;
    message: string;
}

/**
 * Formal DSL Parser
 * Supports:
 * - Metadata: title, description, type, theme
 * - Nodes: id [attrs] { ...children... }
 * - Edges: id1 -> id2 [attrs]
 */
export const parseDSL = (text: string): ParsedDiagram & { errors: ParseError[] } => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const metadata: DiagramMetadata = {};
    const errors: ParseError[] = [];

    const lines = text.split('\n');
    const nodeMap = new Map<string, Node>();

    let groupStack: string[] = [];
    let nextX = 50;
    let nextY = 100;

    const parseAttrs = (attrStr: string) => {
        const attrs: any = {};
        attrStr.split(',').forEach(pair => {
            const [k, v] = pair.split(':').map(s => s.trim());
            if (k && v) attrs[k] = v.replace(/^"|"$/g, '');
        });
        return attrs;
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('//') || line.startsWith('#')) continue;

        // Metadata
        const metaMatch = line.match(/^(title|description|type|theme)\s+(.*)$/i);
        if (metaMatch) {
            const key = metaMatch[1].toLowerCase() as keyof DiagramMetadata;
            metadata[key] = metaMatch[2].trim().replace(/^"|"$/g, '');
            continue;
        }

        // Group End
        if (line === '}') {
            groupStack.pop();
            continue;
        }

        // Edge Detection (Source -> Target or Source > Target or Source --> Target)
        const edgeMatch = line.match(/^(.+?)\s*(->|-->|>)\s*(.+)$/);
        if (edgeMatch) {
            const sourceRaw = edgeMatch[1].trim();
            const targetPart = edgeMatch[3].trim();

            // Look for attrs [...]
            const attrMatch = targetPart.match(/(.*?)\[(.*?)\]/);
            let targetRaw = targetPart;
            let attrs: any = {};
            if (attrMatch) {
                targetRaw = attrMatch[1].trim();
                attrs = parseAttrs(attrMatch[2]);
            }

            // Look for label after colon
            if (targetRaw.includes(':')) {
                const parts = targetRaw.split(':').map(s => s.trim());
                targetRaw = parts[0];
                attrs.label = parts[1];
            }

            const sourceId = sourceRaw.replace(/^"|"$/g, '');
            const targetId = targetRaw.replace(/^"|"$/g, '');

            // Ensure nodes exist for edges if not already defined
            [sourceId, targetId].forEach(id => {
                if (!nodeMap.has(id)) {
                    const n = createDefaultNode(id, nextX, nextY);
                    nodes.push(n);
                    nodeMap.set(id, n);
                    nextX += 250;
                }
            });

            edges.push({
                id: `e-${sourceId}-${targetId}-${edges.length}`,
                source: sourceId,
                target: targetId,
                label: attrs.label,
                animated: attrs.style === 'dashed',
                style: {
                    stroke: attrs.color || '#94a3b8',
                    strokeWidth: attrs.thickness ? parseInt(attrs.thickness) : 2,
                    strokeDasharray: attrs.style === 'dashed' ? '5 5' : undefined
                },
                data: { ...attrs }
            });
            continue;
        }

        // Node or Group Start
        const isGroupStart = line.endsWith('{');
        const content = isGroupStart ? line.substring(0, line.length - 1).trim() : line;

        const attrMatch = content.match(/(.*?)\[(.*?)\]/);
        let idRaw = content;
        let attrs: any = {};
        if (attrMatch) {
            idRaw = attrMatch[1].trim();
            attrs = parseAttrs(attrMatch[2]);
        }

        const id = idRaw.replace(/^"|"$/g, '');
        const parentId = groupStack[groupStack.length - 1];

        if (nodeMap.has(id)) {
            const existing = nodeMap.get(id)!;
            // Update existing node with newly found attributes/position
            if (attrs.x) existing.position.x = parseInt(attrs.x);
            if (attrs.y) existing.position.y = parseInt(attrs.y);
            existing.data = { ...existing.data, ...attrs };
            if (parentId) existing.parentNode = parentId;
            if (isGroupStart) existing.type = 'group';
        } else {
            const node: Node = {
                id,
                type: isGroupStart ? 'group' : (attrs.type || (attrs.icon ? 'icon' : 'rectangle')),
                position: {
                    x: attrs.x ? parseInt(attrs.x) : nextX,
                    y: attrs.y ? parseInt(attrs.y) : nextY
                },
                parentNode: parentId,
                data: {
                    label: attrs.label || id,
                    icon: attrs.icon,
                    color: attrs.color || '#eff6ff',
                    width: attrs.width ? parseInt(attrs.width) : (isGroupStart ? 400 : 180),
                    height: attrs.height ? parseInt(attrs.height) : (isGroupStart ? 300 : 60),
                    ...attrs
                }
            };
            nodes.push(node);
            nodeMap.set(id, node);
            if (!isGroupStart) nextX += 250;
            else nextY += 400;
        }

        if (isGroupStart) {
            groupStack.push(id);
        }
    }

    return { metadata, nodes, edges, errors };
};

const createDefaultNode = (id: string, x: number, y: number): Node => ({
    id,
    type: 'rectangle',
    position: { x, y },
    data: { label: id, color: '#eff6ff' }
});

/**
 * Formal DSL Serializer
 * Produces a stable, alphabetical representation for Git-friendliness.
 */
export const serializeToDSL = (nodes: Node[], edges: Edge[], metadata: DiagramMetadata = {}): string => {
    const lines: string[] = [];

    // 1. Metadata (Stable order)
    if (metadata.title) lines.push(`title ${metadata.title}`);
    if (metadata.description) lines.push(`description ${metadata.description}`);
    if (metadata.type) lines.push(`type ${metadata.type}`);
    if (metadata.theme) lines.push(`theme ${metadata.theme}`);
    if (Object.keys(metadata).length > 0) lines.push('');

    const safeId = (id: string) => id.includes(' ') || id.includes('>') || id.includes('-') ? `"${id}"` : id;

    const formatAttrs = (n: Node) => {
        const parts: string[] = [];
        if (n.type !== 'rectangle' && n.type !== 'group') parts.push(`type: ${n.type}`);
        if (n.data?.icon) parts.push(`icon: ${n.data.icon}`);
        if (n.data?.color && n.data.color !== '#eff6ff') parts.push(`color: ${n.data.color}`);

        // Position and size (Stable)
        parts.push(`x: ${Math.round(n.position.x)}`);
        parts.push(`y: ${Math.round(n.position.y)}`);
        if (n.data?.width) parts.push(`width: ${Math.round(n.data.width)}`);
        if (n.data?.height) parts.push(`height: ${Math.round(n.data.height)}`);

        return parts.length > 0 ? ` [${parts.join(', ')}]` : '';
    };

    // 2. Groups and Nested Nodes
    const groups = nodes.filter(n => n.type === 'group').sort((a, b) => a.id.localeCompare(b.id));
    const nodesByGroup = new Map<string, Node[]>();
    nodes.forEach(n => {
        if (n.parentNode) {
            const children = nodesByGroup.get(n.parentNode) || [];
            children.push(n);
            nodesByGroup.set(n.parentNode, children);
        }
    });

    groups.forEach(group => {
        lines.push(`${safeId(group.id)}${formatAttrs(group)} {`);
        const children = nodesByGroup.get(group.id) || [];
        children.sort((a, b) => a.id.localeCompare(b.id)).forEach(child => {
            lines.push(`  ${safeId(child.id)}${formatAttrs(child)}`);
        });
        lines.push('}\n');
    });

    // 3. Independent Nodes
    const topNodes = nodes.filter(n => !n.parentNode && n.type !== 'group')
        .sort((a, b) => a.id.localeCompare(b.id));

    topNodes.forEach(n => {
        lines.push(`${safeId(n.id)}${formatAttrs(n)}`);
    });

    if (topNodes.length > 0) lines.push('');

    // 4. Edges (Sorted by source, then target)
    const sortedEdges = [...edges].sort((a, b) => {
        const sComp = a.source.localeCompare(b.source);
        if (sComp !== 0) return sComp;
        return a.target.localeCompare(b.target);
    });

    const uniqueEdges = new Set<string>();
    sortedEdges.forEach(e => {
        const key = `${e.source}->${e.target}`;
        if (uniqueEdges.has(key)) return;
        uniqueEdges.add(key);

        let edgeLine = `${safeId(e.source)} -> ${safeId(e.target)}`;
        const attrParts: string[] = [];
        if (e.label) attrParts.push(`label: "${e.label}"`);
        if (e.data?.style === 'dashed' || e.animated) attrParts.push(`style: dashed`);
        if (e.data?.color) attrParts.push(`color: ${e.data.color}`);
        if (e.data?.thickness) attrParts.push(`thickness: ${e.data.thickness}`);

        if (attrParts.length > 0) edgeLine += ` [${attrParts.join(', ')}]`;
        lines.push(edgeLine);
    });

    return lines.join('\n');
};

/**
 * Apply a DSL path (Helper for AI)
 * Placeholder for future integration where AI sends raw text patches.
 */
export const applyDslPatch = (currentDsl: string, patch: string): string => {
    // For now, simply append if it looks like a stand-alone addition
    return currentDsl.trim() + '\n\n' + patch.trim();
};
