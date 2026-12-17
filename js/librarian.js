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

    
    update(input, world) {
        
    }
}