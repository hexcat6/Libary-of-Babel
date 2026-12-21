// https://www.redblobgames.com/grids/hexagons/


class hex {
    static #floor = new spritestack("floor");

    constructor (q, r, s, z, type) {
        if (Math.round(q + r + s) !== 0) throw "q + r + s must be 0";
        this.q = q;
        this.r = r;
        this.s = s;
        this.z = z;
        this.type = type;
    }

    draw(ctx, x, y, z, angle, opacity=1) {
        switch (this.type) {
            case "f": 
                // hex.floor.draw(ctx, x, y, z, angle, opacity=1);
                hex.#floor.draw(ctx, x, y, z, angle, opacity=1);
                break;
            default:
                break;
        }
    }
}

class world {
    constructor() {
        this.radius = 2;
        this.voxelSize = 64;
        this.z = 0;
        this.angle = 0;
        // this.tile = new spritestack("floor", this.voxelSize);

        // Store the map as a hexagon and keep the cube coordinate (0,0) in the middle.
        this.world = Array.from({ length: this.radius * 2 + 1 }, (_, row) => {
            return Array.from({ length: this.radius * 2 + 1 }, (_, col) => {
                const q = col - this.radius;
                const r = row - this.radius;
                const s = -q - r;
                const z = this.z;
                var type = "f";

                if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) <= this.radius) {
                    return new hex(q, r, s, z, type);
                }

                return null;
            }).filter(Boolean);
        }).filter(row => row.length > 0);
    }

    rotationConstants(angle, size) {
        angle = angle * Math.PI / 180.0;
        const i_x = Math.cos(angle);
        const i_y = Math.sin(angle);
        const j_x = Math.cos(angle + Math.PI / 2);
        const j_y = Math.sin(angle + Math.PI / 2);

        return { i: {x: i_x, y: i_y}, j: {x: j_x, y: j_y}, k: size};
    }

    rotationGrid(i, j, k, x, y, z) {
        return {
            x: x * i.x + y * j.x,
            y: x * i.y + y * j.y,
            z: z*k
        }
    }

    hexToPixel(hex, size) {
        const x = size * Math.sqrt(3) * (hex.q + hex.r / 2);
        const y = size * 1.5 * hex.r;
        return { x, y };
    }

    pixelToHex(x, y, size) {
        const q = (Math.sqrt(3)/3 * x - 1/3 * y) / size;
        const r = (2/3 * y) / size;
        const s = -q - r;
        return { q, r, s };
    }

    draw(ctx, camera, player) {
        const {i, j, k} = this.rotationConstants(camera.angle, this.voxelSize);
        const renderOrder = [];// array of objects with the function "draw()"

        // player
        renderOrder.push({ thing: player, position: this.rotationGrid(i, j, k, player.x, player.y, player.z) });

        // world
        for (const row of this.world) {
            for (const hex of row) {
                const position = this.hexToPixel(hex, this.voxelSize);
                const rotatedPosition = this.rotationGrid(i, j, k, position.x, position.y, 0);
                renderOrder.push({ thing: hex, position: rotatedPosition });
            }
        }

        renderOrder.sort((a, b) => {
            // console.log(b.thing.constructor.name)
            if (a.thing.constructor.name === "librarian" || b.thing.constructor.name === "librarian") {
                return -1;
            }
            return (a.position.y + a.position.z) - (b.position.y + b.position.z);
            // return (a.position.y) - (b.position.y);
        });
        // console.log(renderOrder)

        const { x: cameraX, y: cameraY, z: cameraZ } = this.rotationGrid(i, j, k, camera.x, camera.y, camera.z);

        ctx.save();
        ctx.translate((ctx.canvas.width/2) - cameraX, (ctx.canvas.height/2) - cameraY + cameraZ);
        for (const { thing, position } of renderOrder) {
            // console.log(thing.draw)
            thing.draw(ctx, position.x, position.y, position.z, camera.angle);
        }

        ctx.restore();
    }
}