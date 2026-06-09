let trail = [];
let echoes = [];

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  createButton("Clear").parent(select("#sketch-controls")).mousePressed(clearOrbit);
}

function clearOrbit() {
  trail = [];
  echoes = [];
}

function draw() {
  background(4, 6, 17);
  drawGuideGrid();
  drawTrail();
  updateEchoes();
}

function drawGuideGrid() {
  stroke(104, 232, 255, 22);
  for (let x = 40; x < width; x += 40) line(x, 0, x, height);
  for (let y = 40; y < height; y += 40) line(0, y, width, y);
}

function drawTrail() {
  noFill();
  stroke(255, 200, 87, 170);
  strokeWeight(2);
  beginShape();
  for (const point of trail) {
    vertex(point.x, point.y);
  }
  endShape();
}

function updateEchoes() {
  for (let i = echoes.length - 1; i >= 0; i--) {
    const echo = echoes[i];
    echo.angle += echo.speed;
    echo.alpha -= 0.25;

    const x = echo.center.x + cos(echo.angle) * echo.radius;
    const y = echo.center.y + sin(echo.angle) * echo.radius;
    noStroke();
    fill(echo.hue, echo.tint, 255, echo.alpha);
    circle(x, y, echo.size);

    if (echo.alpha <= 0) {
      echoes.splice(i, 1);
    }
  }
}

function mouseDragged() {
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) {
    return;
  }

  const point = createVector(mouseX, mouseY);
  trail.push(point);

  if (trail.length > 140) {
    trail.shift();
  }

  echoes.push({
    center: point.copy(),
    radius: random(12, 42),
    angle: random(TWO_PI),
    speed: random(0.018, 0.055),
    size: random(4, 10),
    hue: random([104, 255, 255, 121]),
    tint: random([232, 107, 200, 255]),
    alpha: 190
  });
}
