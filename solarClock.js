function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  angleMode(RADIANS);
  textFont("monospace");
}

function draw() {
  background(4, 6, 17);
  translate(width / 2, height / 2);

  const h = hour() % 12;
  const m = minute();
  const s = second();
  const ms = millis() % 1000;

  drawOrbit(180, color(104, 232, 255, 90));
  drawOrbit(125, color(255, 107, 214, 90));
  drawOrbit(75, color(255, 200, 87, 95));

  drawPlanet(map(h + m / 60, 0, 12, -HALF_PI, TWO_PI - HALF_PI), 180, 22, color(104, 232, 255), "H");
  drawPlanet(map(m + s / 60, 0, 60, -HALF_PI, TWO_PI - HALF_PI), 125, 16, color(255, 107, 214), "M");
  drawPlanet(map(s + ms / 1000, 0, 60, -HALF_PI, TWO_PI - HALF_PI), 75, 10, color(255, 200, 87), "S");

  noStroke();
  fill(238, 247, 255);
  circle(0, 0, 36 + sin(frameCount * 0.04) * 5);
  fill(4, 6, 17);
  textAlign(CENTER, CENTER);
  textSize(11);
  text(nf(hour(), 2) + ":" + nf(m, 2) + ":" + nf(s, 2), 0, 0);
}

function drawOrbit(radius, orbitColor) {
  noFill();
  stroke(orbitColor);
  strokeWeight(1);
  circle(0, 0, radius * 2);
}

function drawPlanet(angle, radius, size, planetColor, label) {
  const x = cos(angle) * radius;
  const y = sin(angle) * radius;

  stroke(planetColor);
  line(0, 0, x, y);
  noStroke();
  fill(planetColor);
  circle(x, y, size);
  fill(4, 6, 17);
  textAlign(CENTER, CENTER);
  textSize(10);
  text(label, x, y);
}
