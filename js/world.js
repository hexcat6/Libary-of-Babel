// https://www.redblobgames.com/grids/hexagons/


function Hex(q, r, s) {
    if (Math.round(q + r + s) !== 0) throw "q + r + s must be 0";
    return {q: q, r: r, s: s};
}

class world {
    constructor() {
        this.radius = 2;
        this.voxelSize = 32;
        this.z = 0;
        this.angle = 0;
        this.tile = new spritestack("test_hex3", this.voxelSize);

        // Store the map as a hexagon and keep the cube coordinate (0,0) in the middle.
        this.world = Array.from({ length: this.radius * 2 + 1 }, (_, row) => {
            return Array.from({ length: this.radius * 2 + 1 }, (_, col) => {
                const q = col - this.radius;
                const r = row - this.radius;
                const s = -q - r;

                if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) <= this.radius) {
                    return Hex(q, r, s);
                }

                return null;
            }).filter(Boolean);
        }).filter(row => row.length > 0);
    }

    rotationConstants(angle) {
        angle = angle * Math.PI / 180.0;
        const i_x = Math.cos(angle);
        const i_y = Math.sin(angle);
        const j_x = Math.cos(angle + Math.PI / 2);
        const j_y = Math.sin(angle + Math.PI / 2);

        return { i: {x: i_x, y: i_y}, j: {x: j_x, y: j_y}};
    }

    rotationGrid(i, j, x, y) {
        return {
            x: x * i.x + y * j.x,
            y: x * i.y + y * j.y,
        }
    }

    hexToPixel(hex, size) {
        const x = size * Math.sqrt(3) * (hex.q + hex.r / 2);
        const y = size * 1.5 * hex.r;
        return { x, y };
    }

    draw(ctx) {
        const {i, j} = this.rotationConstants(this.angle);
        const renderOrder = [];
        
        for (const row of this.world) {
            for (const hex of row) {
                const position = this.hexToPixel(hex, this.voxelSize / 2);
                const rotatedPosition = this.rotationGrid(i, j, position.x, position.y);
                renderOrder.push({ hex, position: rotatedPosition });
            }
        }

        renderOrder.sort((a, b) => {
            return (a.position.y) - (b.position.y);
        });

        ctx.save();
        ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2);
        for (const { hex, position } of renderOrder) {
            this.tile.draw(ctx, position.x, position.y, 0, this.angle, 1);
        }

        ctx.restore();
    }
}