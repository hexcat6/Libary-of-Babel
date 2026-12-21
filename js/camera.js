class camera {
    constructor(x, y, z, angle) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.angle = angle;
        this.delay = 0.01;
    }

    #lerp(a, b, t) {
        return a + (b - a) * t;
    }

    #lerpAngle(a, b, t) {
        const delta = ((b - a + 180) % 360 + 360) % 360 - 180;
        return ((a + delta * t + 180) % 360 + 360) % 360 - 180;
    }

    update(player, deltaTime, world) {
        var {q, r, s} = world.pixelToHex(player.x, player.y, world.voxelSize);
        q = Math.round(q);
        r = Math.round(r);
        s = Math.round(s);
        var {x, y} = world.hexToPixel({q, r, s}, world.voxelSize);


        this.x = this.#lerp(this.x, x, deltaTime*this.delay);
        this.y = this.#lerp(this.y, y, deltaTime*this.delay);
        this.z = this.#lerp(this.z, player.z+0.7, deltaTime*this.delay);
        const radiansToAngle = 180.0 / Math.PI;

        this.angle = this.#lerpAngle(this.angle, (-Math.atan2(player.y - this.y, player.x - this.x) * radiansToAngle)-90, deltaTime*this.delay);
    }
}