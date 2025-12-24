export const CanvasTool = {
    InsertMenu: 'insertMenu',
    AIAssistant: 'aiAssistant',
    Selection: 'selection',
    Rectangle: 'rectangle',
    Ellipse: 'ellipse',
    Connector: 'connector',
    Line: 'line',
    Freehand: 'freehand',
    Text: 'text',
    Style: 'style',
    Frame: 'frame',
    Comment: 'comment',
    Hand: 'hand',
    Stamp: 'stamp',
} as const;

export type CanvasToolType = typeof CanvasTool[keyof typeof CanvasTool];

export type ShapeType = 'rectangle' | 'circle' | 'diamond' | 'triangle' | 'cloud' | 'cylinder' | 'figure' | 'icon' | 'image' | 'code-block';
export type FramePreset = 'phone' | 'tablet' | 'desktop' | 'browser';
