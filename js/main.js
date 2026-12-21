const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const map = new world();
const human = new librarian(0, 0, 0, 1, 1, 1);
const cctv = new camera(1000, 0, 0, 0);

var input = [];
const key = ["w", "a", "s", "d", " ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

window.addEventListener('keydown', (event) => {
    if (event.repeat)
        return;
    if (key.indexOf(event.key) !== -1) {
        if (input.indexOf(event.key) === -1) {
            input.unshift(event.key)
        }
    }
});

window.addEventListener('keyup', (event) => {
    if (event.repeat)
        return;
    if (key.indexOf(event.key) !== -1 && input.indexOf(event.key) !== -1) {
        var index = input.indexOf(event.key)
        input.splice(index, 1)
    }
});

canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / (rect.right - rect.left) * canvas.width;
    const y = (event.clientY - rect.top) / (rect.bottom - rect.top) * canvas.height;
    const angle = Math.atan2((y - canvas.height / 2), (x - canvas.width / 2)) * 180 / Math.PI;
});


function update() {
    // console.log(input);
    human.update(input, map, deltaTime, cctv);
    // map.angle += 0.1;
    cctv.update(human, deltaTime, map);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = "gray";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    map.draw(ctx, cctv, human);
    
    ctx.fillStyle = "red";
    ctx.fillRect(canvas.width / 2, canvas.height/2, 1, 1);
}

function loop() {
    tick(performance.now());// calculate delta time
    update();
    draw();
    window.requestAnimationFrame(loop);
}
loop();