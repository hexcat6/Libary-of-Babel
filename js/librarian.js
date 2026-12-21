// basicaly the player class

class librarian extends spritestack {
    // x, y, width, height, depth
    constructor(x, y, z, w, h, d) {
        super("human");
        this.x = x;this.vx = 0;this.ax = 0;
        this.y = y;this.vy = 0;this.ay = 0;
        this.z = z;this.vz = 0;this.az = 0;
        this.w = w;
        this.h = h;
        this.d = d;
        this.angle = 0;        
    }
    
    #lerpAngle(a, b, t) {
        const delta = ((b - a + 180) % 360 + 360) % 360 - 180;
        return ((a + delta * t + 180) % 360 + 360) % 360 - 180;
    }

    update(input, world, deltaTime, camera) {
        const angleToRadians = Math.PI / 180.0;
        const radiansToAngle = 180.0 / Math.PI;
        let moveX = 0;
        let moveY = 0;

        if (input.includes("a") || input.includes("ArrowLeft") ) moveX -= 1;
        if (input.includes("d") || input.includes("ArrowRight")) moveX += 1;
        if (input.includes("w") || input.includes("ArrowUp")   ) moveY -= 1;
        if (input.includes("s") || input.includes("ArrowDown") ) moveY += 1;

        const length = Math.hypot(moveX, moveY);
        if (length > 0) {
            moveX /= length;
            moveY /= length;

            const angle = -camera.angle * angleToRadians;
            this.ax = moveX * Math.cos(angle) - moveY * Math.sin(angle);
            this.ay = moveX * Math.sin(angle) + moveY * Math.cos(angle);
            // this.angle = this.#lerp(this.angle, Math.atan2(-this.ax, -this.ay) * radiansToAngle, deltaTime * 0.1);
            var direction = Math.atan2(-this.ax, -this.ay) * radiansToAngle;
            this.angle = this.#lerpAngle(this.angle, direction, deltaTime * 0.1);
        }

        this.vx += this.ax;
        this.vy += this.ay;
        this.vz += this.az;

        // magic numbers for friction
        this.vx /= 2; // Ground Friction
        this.vy /= 2; // Ground Friction
        this.vz /= 2; // Air Friction


        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.z += this.vz * deltaTime;


        this.ax = 0;this.ay = 0;this.az = 0;
    }

    draw(ctx, x, y, z, angle) {
        super.draw(ctx, x, y, z, angle-this.angle);
    }
}