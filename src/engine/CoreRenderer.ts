export interface Point {
    x: number;
    y: number;
}

export interface Transform {
    x: number;
    y: number;
    k: number; // Scale
}

export class CoreRenderer {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private transform: Transform = { x: 0, y: 0, k: 1 };
    private pixelRatio: number = 1;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const context = canvas.getContext('2d', { alpha: false }); // Optimization
        if (!context) throw new Error("Could not get 2D context");
        this.ctx = context;
        this.resize();
    }

    public resize() {
        // Handle High DPI displays for crisp rendering
        this.pixelRatio = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();

        this.canvas.width = rect.width * this.pixelRatio;
        this.canvas.height = rect.height * this.pixelRatio;

        this.canvas.style.width = `${rect.width}px`;
        this.canvas.style.height = `${rect.height}px`;

        this.ctx.scale(this.pixelRatio, this.pixelRatio);
    }

    public getTransform(): Transform {
        return { ...this.transform };
    }

    public setTransform(t: Partial<Transform>) {
        this.transform = { ...this.transform, ...t };
    }

    public zoom(point: Point, delta: number) {
        const factor = Math.pow(1.001, delta);
        const newScale = Math.max(0.1, Math.min(5, this.transform.k * factor));

        // Zoom towards mouse pointer logic
        const dx = (point.x - this.transform.x) / this.transform.k;
        const dy = (point.y - this.transform.y) / this.transform.k;

        this.transform.k = newScale;
        this.transform.x = point.x - dx * newScale;
        this.transform.y = point.y - dy * newScale;
    }

    public pan(dx: number, dy: number) {
        this.transform.x += dx;
        this.transform.y += dy;
    }

    public screenToWorld(x: number, y: number): Point {
        return {
            x: (x - this.transform.x) / this.transform.k,
            y: (y - this.transform.y) / this.transform.k
        };
    }

    public worldToScreen(x: number, y: number): Point {
        return {
            x: x * this.transform.k + this.transform.x,
            y: y * this.transform.k + this.transform.y
        };
    }

    public rect(x: number, y: number, w: number, h: number, color: string, radius: number = 0, strokeOnly: boolean = false, strokeColor: string = '#e1e4e8', lineWidth: number = 1, shadow: boolean = false) {
        const { x: tx, y: ty, k } = this.transform;

        const sx = x * k + tx;
        const sy = y * k + ty;
        const sw = w * k;
        const sh = h * k;

        if (shadow && !strokeOnly) {
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.05)';
            this.ctx.shadowBlur = 10 * k;
            this.ctx.shadowOffsetY = 4 * k;
        } else {
            this.ctx.shadowColor = 'transparent';
        }

        this.ctx.beginPath();
        this.ctx.roundRect(sx, sy, sw, sh, radius * k);
        if (!strokeOnly) {
            this.ctx.fillStyle = color;
            this.ctx.fill();
        }

        this.ctx.shadowColor = 'transparent'; // Reset shadow for stroke

        if (strokeColor !== 'transparent') {
            this.ctx.strokeStyle = strokeColor;
            this.ctx.lineWidth = lineWidth * k;
            this.ctx.stroke();
        }
    }

    public renderGroup(x: number, y: number, w: number, h: number, label: string, color: string = 'rgba(59, 130, 246, 0.05)', borderColor: string = '#3b82f6') {
        const { x: tx, y: ty, k } = this.transform;

        const sx = x * k + tx;
        const sy = y * k + ty;
        const sw = w * k;
        const sh = h * k;

        // Draw group background with subtle fill
        this.ctx.fillStyle = color;
        this.ctx.fillRect(sx, sy, sw, sh);

        // Draw dashed border
        this.ctx.strokeStyle = borderColor;
        this.ctx.lineWidth = 2 * k;
        this.ctx.setLineDash([8 * k, 4 * k]);
        this.ctx.strokeRect(sx, sy, sw, sh);
        this.ctx.setLineDash([]);

        // Draw label background
        const labelPadding = 8 * k;
        const labelHeight = 24 * k;
        this.ctx.fillStyle = borderColor;
        this.ctx.fillRect(sx, sy, sw, labelHeight);

        // Draw label text
        this.ctx.font = `600 ${12 * k}px Inter, sans-serif`;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(label, sx + labelPadding, sy + labelHeight / 2);
    }

    public line(x1: number, y1: number, x2: number, y2: number, color: string, lineWidth: number = 2) {
        const { x: tx, y: ty, k } = this.transform;
        this.ctx.beginPath();
        this.ctx.moveTo(x1 * k + tx, y1 * k + ty);
        this.ctx.lineTo(x2 * k + tx, y2 * k + ty);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth * k;
        this.ctx.lineCap = 'round';
        this.ctx.stroke();
    }

    public path(points: Point[], color: string, lineWidth: number = 2) {
        if (points.length < 2) return;
        const { x: tx, y: ty, k } = this.transform;
        this.ctx.beginPath();
        this.ctx.moveTo(points[0].x * k + tx, points[0].y * k + ty);
        for (let i = 1; i < points.length; i++) {
            this.ctx.lineTo(points[i].x * k + tx, points[i].y * k + ty);
        }
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth * k;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.stroke();
    }

    public text(text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'center') {
        const { x: tx, y: ty, k } = this.transform;

        this.ctx.font = `600 ${size * k}px Inter, sans-serif`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(text, x * k + tx, y * k + ty);
    }

    public circle(x: number, y: number, w: number, h: number, color: string) {
        const { x: tx, y: ty, k } = this.transform;
        const sx = x * k + tx;
        const sy = y * k + ty;
        const sw = w * k;
        const sh = h * k;

        this.ctx.beginPath();
        // Ellipse
        this.ctx.ellipse(sx + sw / 2, sy + sh / 2, sw / 2, sh / 2, 0, 0, 2 * Math.PI);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        this.ctx.strokeStyle = '#e1e4e8';
        this.ctx.lineWidth = 1 * k;
        this.ctx.stroke();
    }

    public diamond(x: number, y: number, w: number, h: number, color: string) {
        const { x: tx, y: ty, k } = this.transform;
        const sx = x * k + tx, sy = y * k + ty, sw = w * k, sh = h * k;
        this.ctx.beginPath();
        this.ctx.moveTo(sx + sw / 2, sy);
        this.ctx.lineTo(sx + sw, sy + sh / 2);
        this.ctx.lineTo(sx + sw / 2, sy + sh);
        this.ctx.lineTo(sx, sy + sh / 2);
        this.ctx.closePath();
        this.ctx.fillStyle = color; this.ctx.fill();
        this.ctx.strokeStyle = '#e1e4e8'; this.ctx.lineWidth = 1 * k; this.ctx.stroke();
    }

    public triangle(x: number, y: number, w: number, h: number, color: string) {
        const { x: tx, y: ty, k } = this.transform;
        const sx = x * k + tx, sy = y * k + ty, sw = w * k, sh = h * k;
        this.ctx.beginPath();
        this.ctx.moveTo(sx + sw / 2, sy);
        this.ctx.lineTo(sx + sw, sy + sh);
        this.ctx.lineTo(sx, sy + sh);
        this.ctx.closePath();
        this.ctx.fillStyle = color; this.ctx.fill();
        this.ctx.strokeStyle = '#e1e4e8'; this.ctx.lineWidth = 1 * k; this.ctx.stroke();
    }

    public parallelogram(x: number, y: number, w: number, h: number, color: string) {
        const { x: tx, y: ty, k } = this.transform;
        const sx = x * k + tx, sy = y * k + ty, sw = w * k, sh = h * k;
        const skew = sw * 0.2;
        this.ctx.beginPath();
        this.ctx.moveTo(sx + skew, sy);
        this.ctx.lineTo(sx + sw, sy);
        this.ctx.lineTo(sx + sw - skew, sy + sh);
        this.ctx.lineTo(sx, sy + sh);
        this.ctx.closePath();
        this.ctx.fillStyle = color; this.ctx.fill();
        this.ctx.strokeStyle = '#e1e4e8'; this.ctx.lineWidth = 1 * k; this.ctx.stroke();
    }

    public cylinder(x: number, y: number, w: number, h: number, color: string) {
        const { x: tx, y: ty, k } = this.transform;
        const sx = x * k + tx, sy = y * k + ty, sw = w * k, sh = h * k;
        const ry = sh * 0.1;

        // Body
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy + ry);
        this.ctx.lineTo(sx, sy + sh - ry);
        this.ctx.ellipse(sx + sw / 2, sy + sh - ry, sw / 2, ry, 0, 0, Math.PI);
        this.ctx.lineTo(sx + sw, sy + ry);
        this.ctx.ellipse(sx + sw / 2, sy + ry, sw / 2, ry, 0, 0, -Math.PI);
        this.ctx.fill();
        // Top cap full
        this.ctx.beginPath();
        this.ctx.ellipse(sx + sw / 2, sy + ry, sw / 2, ry, 0, 0, 2 * Math.PI);
        this.ctx.fillStyle = color; this.ctx.fill();
        this.ctx.strokeStyle = '#e1e4e8'; this.ctx.lineWidth = 1 * k; this.ctx.stroke();

        // Body Outline
        this.ctx.beginPath();
        this.ctx.moveTo(sx, sy + ry);
        this.ctx.lineTo(sx, sy + sh - ry);
        this.ctx.ellipse(sx + sw / 2, sy + sh - ry, sw / 2, ry, 0, 0, Math.PI);
        this.ctx.lineTo(sx + sw, sy + ry);
        this.ctx.stroke();
    }

    public cloud(x: number, y: number, w: number, h: number, color: string) {
        const { x: tx, y: ty, k } = this.transform;
        const sx = x * k + tx, sy = y * k + ty, sw = w * k, sh = h * k;

        this.ctx.beginPath();
        this.ctx.moveTo(sx + sw * 0.2, sy + sh * 0.8);
        this.ctx.bezierCurveTo(sx - sw * 0.1, sy + sh * 0.8, sx - sw * 0.1, sy + sh * 0.4, sx + sw * 0.2, sy + sh * 0.4);
        this.ctx.bezierCurveTo(sx + sw * 0.2, sy, sx + sw * 0.5, sy, sx + sw * 0.5, sy + sh * 0.3);
        this.ctx.bezierCurveTo(sx + sw * 0.5, sy * 0.9, sx + sw * 0.8, sy * 0.9, sx + sw * 0.8, sy + sh * 0.4);
        this.ctx.bezierCurveTo(sx + sw * 1.1, sy + sh * 0.4, sx + sw * 1.1, sy + sh * 0.8, sx + sw * 0.8, sy + sh * 0.8);
        this.ctx.closePath();
        this.ctx.fillStyle = color; this.ctx.fill();
        this.ctx.strokeStyle = '#e1e4e8'; this.ctx.lineWidth = 1 * k; this.ctx.stroke();
    }

    public arrow(x: number, y: number, angle: number, color: string) {
        const { k } = this.transform;
        const size = 6 * k;
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(angle);
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(-size, size / 2);
        this.ctx.lineTo(-size, -size / 2);
        this.ctx.closePath();
        this.ctx.fillStyle = color;
        this.ctx.fill();
        this.ctx.restore();
    }

    public polyline(points: { x: number, y: number }[], color: string, dashed: boolean = false, endArrow: boolean = false, lineWidth: number = 2, orthogonal: boolean = false) {
        if (points.length < 2) return;
        const { x: tx, y: ty, k } = this.transform;

        this.ctx.beginPath();
        if (dashed) this.ctx.setLineDash([5 * k, 5 * k]);
        else this.ctx.setLineDash([]);

        const start = points[0];
        this.ctx.moveTo(start.x * k + tx, start.y * k + ty);

        if (orthogonal && points.length === 2) {
            // Simple 3-step orthogonal path for 2 points
            const p1 = points[0];
            const p2 = points[1];
            const midX = p1.x + (p2.x - p1.x) / 2;

            this.ctx.lineTo(midX * k + tx, p1.y * k + ty);
            this.ctx.lineTo(midX * k + tx, p2.y * k + ty);
            this.ctx.lineTo(p2.x * k + tx, p2.y * k + ty);
        } else {
            for (let i = 1; i < points.length; i++) {
                const p = points[i];
                this.ctx.lineTo(p.x * k + tx, p.y * k + ty);
            }
        }

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = (lineWidth || 2) * k;
        this.ctx.lineJoin = 'round';
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        if (endArrow) {
            const last = points[points.length - 1];
            const prev = points[points.length - 2];
            let dx, dy;
            if (orthogonal && points.length === 2) {
                dx = 1; dy = 0; // Final segment is always horizontal in my orthogonal logic
            } else {
                dx = (last.x - prev.x);
                dy = (last.y - prev.y);
            }
            const angle = Math.atan2(dy, dx);
            this.arrow(last.x * k + tx, last.y * k + ty, angle, color);
        }
    }

    public bezier(x1: number, y1: number, x2: number, y2: number, color: string, dashed: boolean = false, endArrow: boolean = false, lineWidth: number = 2) {
        const { x: tx, y: ty, k } = this.transform;

        this.ctx.beginPath();
        if (dashed) {
            this.ctx.setLineDash([5 * k, 5 * k]);
        } else {
            this.ctx.setLineDash([]);
        }

        const sx = x1 * k + tx;
        const sy = y1 * k + ty;
        const ex = x2 * k + tx;
        const ey = y2 * k + ty;

        this.ctx.moveTo(sx, sy);

        // Cubic bezier control points (horizontal flow)
        const cp1x = sx + (ex - sx) / 2;
        const cp1y = sy;
        const cp2x = ex - (ex - sx) / 2;
        const cp2y = ey;

        this.ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, ex, ey);

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = (lineWidth || 2) * k;
        this.ctx.stroke();
        this.ctx.setLineDash([]); // Reset

        if (endArrow) {
            // Calc angle at end
            // Derivative of bezier at t=1? 
            // Tangent vector is (ex - cp2x, ey - cp2y) = (ex - (ex - dx/2), 0) ??
            // Actually parallel to x axis at end if cp2y = ey.
            // But cp2x = ex - dx/2. So vector is (dx/2, 0). Angle 0? 
            // If vertical? cp1x = sx, cp1y = sy + dy/2...
            // My implementation purely horizontal flow: cp1y=sy, cp2y=ey.
            // So enters horizontal, exits horizontal.
            // Perfect for left-to-right graphs. 
            // If nodes are vertical, it might look weird.
            // But for now, valid.
            // Angle is 0 if x2 > x1, PI if x2 < x1?
            // Vector: P3 - P2 = (ex, ey) - (cp2x, cp2y)
            const vx = ex - cp2x;
            const vy = ey - cp2y; // 0
            const angle = Math.atan2(vy, vx);
            this.arrow(ex, ey, angle, color);
        }
    }

    public clear() {
        // Fill with white instead of clearing to transparent (which appears black with alpha: false)
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid (optional, simple logic)
        // ...
    }
}
