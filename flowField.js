let particles = [];
let fieldSeed = 3;
const particleCount = 620;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  colorMode(HSB, 360, 100, 100, 100);
  resetField();
}

function resetField() {
  particles = [];
  fieldSeed = random(10000);
  noiseSeed(fieldSeed);
  background(228, 78, 5);

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      pos: createVector(random(width), random(height)),
      vel: p5.Vector.random2D().mult(random(0.2, 1.2)),
      hue: random([190, 315, 42, 145]),
      life: random(80, 220)
    });
  }
}

function draw() {
  fill(228, 78, 5, 5);
  noStroke();
  rect(0, 0, width, height);

  for (const p of particles) {
    const old = p.pos.copy();
    const force = getFieldForce(p.pos.x, p.pos.y);
    const mouseForce = createVector(mouseX - p.pos.x, mouseY - p.pos.y).setMag(0.018);

    p.vel.add(force).add(mouseForce);
    p.vel.limit(2.2);
    p.pos.add(p.vel);
    p.life -= 0.7;

    stroke(p.hue, 75, 100, 36);
    strokeWeight(1.2);
    line(old.x, old.y, p.pos.x, p.pos.y);

    if (p.life <= 0 || outside(p.pos)) {
      respawnParticle(p);
    }
  }
}

function getFieldForce(x, y) {
  const angle = noise(x * 0.006, y * 0.006, frameCount * 0.002) * TWO_PI * 4;
  return p5.Vector.fromAngle(angle).mult(0.08);
}

function outside(pos) {
  return pos.x < -20 || pos.x > width + 20 || pos.y < -20 || pos.y > height + 20;
}

function respawnParticle(p) {
  p.pos.set(random(width), random(height));
  p.vel = p5.Vector.random2D().mult(random(0.2, 1));
  p.life = random(80, 220);
}

function mousePressed() {
  resetField();
}
