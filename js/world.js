// https://www.redblobgames.com/grids/hexagons/


class world {
    constructor(world) {
        this.world = world;
        this.depth = world.length; // Add depth for z-axis
        this.height = world[0].length;
        this.width = world[0][0].length;
        this.angle = 0;
        this.tile = new spritestack("tile", 16);// t

    }

    getBlock(x, y, z) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height || z < 0 || z >= this.depth) {
            return null;
        }
        return this.world[z][y][x];
    }
    
    transform(angle, blockSize) {
        angle = angle * Math.PI / 180.0;
        const i_x = Math.cos(angle) * blockSize;
        const i_y = Math.sin(angle) * blockSize;
        const j_x = Math.cos(angle + Math.PI / 2) * blockSize;
        const j_y = Math.sin(angle + Math.PI / 2) * blockSize;

        return { i: {x: i_x, y: i_y}, j: {x: j_x, y: j_y}};
    }

    toScreenCoordinate(i, j, x, y) {
        return {
            x: x * i.x + y * j.x,
            y: x * i.y + y * j.y,
        }
    }

    draw(ctx, player, entities, particles) {
        this.angle = -player.angle; // Use player's angle for rendering
        const blockSize = 16;// voxel size in pixels
        const {i, j} = this.transform(this.angle, blockSize);
        var voxels = [];

        this.area(player, voxelCharacters, 8).forEach(voxel => {
            let pos = this.toScreenCoordinate(i, j, voxel.x, voxel.y);
            voxels.push({ x: pos.x, y: pos.y, z: voxel.z * blockSize, type: voxel.type });
        });

        let pos = this.toScreenCoordinate(i, j, player.x, player.y);
        voxels.push({ x: pos.x, y: pos.y, z: (player.z+0.5)*blockSize, type: "player"});

        entities.forEach(entity => {
            let pos = this.toScreenCoordinate(i, j, entity.x, entity.y);
            voxels.push({
                x: pos.x,
                y: pos.y,
                z: entity.z * blockSize,
                type: "entity",
                entity: entity
            });
        });

        particles.forEach(particle => {
            let pos = this.toScreenCoordinate(i, j, particle.x, particle.y);

            voxels.push({
                x: pos.x,
                y: pos.y,
                z: particle.z * blockSize,
                type: "particle",
                colour: particle.colour
            });
        });

        voxels.sort((a, b) => {
            return (a.z + a.y) - (b.z + b.y);
        });

        ctx.save();
        pos = this.toScreenCoordinate(i, j, player.x, player.y);
        ctx.translate(75-pos.x, 50+blockSize-pos.y+player.z*blockSize);// 50 is the center of the canvas
        
        const playerIndex = voxels.findIndex(voxel => voxel.type == "player");
        
        for (let i = 0; i < voxels.length; i++) {
            const voxel = voxels[i];
            var opacity = 1;
            if (i>playerIndex && playerIndex > voxels.length/3) {
                const player = voxels[playerIndex];
                if (voxel.z >= player.z) {
                    const distance = Math.sqrt((player.x - voxel.x)**2 + ((player.y+player.z) - (voxel.y+voxel.z))**2);
                    if (distance < 100) {
                        opacity = 0.1;
                    }
                }
            }
            // console.log(opacity)
            switch (voxel.type) {
                case "t":
                    this.tile.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle, opacity);break;
                case "player":
                    ctx.restore();
                    player.draw(ctx);
                    ctx.save();
                    ctx.translate(75-pos.x, 50+blockSize-pos.y+player.z*blockSize);break;
                case "particle":
                    particleSystem.draw(ctx, voxel.colour, voxel.x, voxel.y, voxel.z);break;
                case "entity":
                    voxel.entity.draw(ctx, voxel.x, voxel.y, voxel.z, this.angle);break;
            }
        }
        ctx.restore();
    }

    // Axis-Aligned Bounding Box (AABB) collision detection
    aabb(a, b) {
        return  a.x + a.w > b.x &&
                a.x < b.x + b.w &&
                a.y + a.h > b.y &&
                a.y < b.y + b.h &&
                a.z + a.d > b.z &&
                a.z < b.z + b.d;
    }

    area(player, types, space = 1) {
        let xStart = Math.floor(player.x - space);
        let xEnd = Math.ceil((player.x + player.w) + space);
        let yStart = Math.floor(player.y - space);
        let yEnd = Math.ceil((player.y + player.h) + space);
        let zStart = Math.floor(player.z - space);
        let zEnd = Math.ceil((player.z + player.d) + space);

        var area = [];

        for (let y = yStart; y < yEnd; y++) {
          for (let x = xStart; x < xEnd; x++) {
            for (let z = zStart; z < zEnd; z++) {
                let isOutside = x < 0 || x >= this.width ||
                                y < 0 || y >= this.height ||
                                z < 0 || z >= this.depth;
                let here = isOutside ? "." : this.world[z][y][x];
                if (types.indexOf(here) !== -1) {
                    area.push({ x: x, y: y, z: z, w: 1, h: 1, d: 1, type: here });
                }
            }
          }
        }
        return area;
    }
}