const perfectFrameTime = 1000 / 60;
let deltaTime = 0;
let lastTimestamp = 0;

function tick(timestamp) {
    deltaTime = (timestamp - lastTimestamp) / perfectFrameTime;
    lastTimestamp = timestamp;
}

let fps = 0;
let framesThisSecond = 0;
let lastFpsUpdate = Date.now();

function getFPS() {
    framesThisSecond++;
    
    if (Date.now() - lastFpsUpdate >= 1000) {
        fps = framesThisSecond;
        framesThisSecond = 0;
        lastFpsUpdate = Date.now();
    }
    
    return fps;
}