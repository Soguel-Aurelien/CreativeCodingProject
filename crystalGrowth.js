let signal = [];
let spectrum = [];
let trace = [];
let time = 0;
let resetButton;
const pointCount = 180;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");

  resetButton = createButton("New signal");
  resetButton.parent(select("#sketch-controls"));
  resetButton.mousePressed(resetSignal);

  resetSignal();
}

function resetSignal() {
  signal = createSignal();
  spectrum = discreteFourier(signal).sort((a, b) => b.radius - a.radius);
  trace = [];
  time = 0;
}

function createSignal() {
  const points = [];
  const wobble = random(0.8, 1.8);
  const petals = floor(random(3, 8));

  for (let i = 0; i < pointCount; i++) {
    const angle = map(i, 0, pointCount, 0, TWO_PI);
    const radius = 90 + sin(angle * petals) * 42 + noise(cos(angle) * wobble, sin(angle) * wobble) * 55;
    points.push(createVector(cos(angle) * radius, sin(angle) * radius));
  }

  return points;
}

function draw() {
  background(4, 6, 17);
  translate(width / 2, height / 2);

  const endpoint = drawEpicycles(0, 0, spectrum);
  trace.unshift(endpoint);

  drawTrace();
  time += TWO_PI / spectrum.length;

  if (time > TWO_PI) {
    time = 0;
    trace = [];
  }
}

function discreteFourier(points) {
  const result = [];
  const n = points.length;

  for (let k = 0; k < n; k++) {
    let re = 0;
    let im = 0;

    for (let i = 0; i < n; i++) {
      const phi = TWO_PI * k * i / n;
      re += points[i].x * cos(phi) + points[i].y * sin(phi);
      im += -points[i].x * sin(phi) + points[i].y * cos(phi);
    }

    re /= n;
    im /= n;
    result.push({
      frequency: k,
      radius: sqrt(re * re + im * im),
      phase: atan2(im, re)
    });
  }

  return result;
}

function drawEpicycles(x, y, circles) {
  for (let i = 0; i < min(circles.length, 38); i++) {
    const circleData = circles[i];
    const previousX = x;
    const previousY = y;
    const angle = circleData.frequency * time + circleData.phase;

    x += cos(angle) * circleData.radius;
    y += sin(angle) * circleData.radius;

    noFill();
    stroke(104, 232, 255, 35);
    strokeWeight(1);
    circle(previousX, previousY, circleData.radius * 2);

    stroke(255, 200, 87, 115);
    line(previousX, previousY, x, y);
  }

  fill(255, 107, 214);
  noStroke();
  circle(x, y, 7);
  return createVector(x, y);
}

function drawTrace() {
  noFill();
  stroke(255, 107, 214, 210);
  strokeWeight(2);
  beginShape();
  for (const point of trace) {
    vertex(point.x, point.y);
  }
  endShape();
}
