let mic;
let fft;
let listening = false;
let startButton;
let particles = [];
const bandCount = 96;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  colorMode(HSB, 360, 100, 100, 100);

  startButton = createButton("Start listening");
  startButton.parent(select("#sketch-controls"));
  startButton.mousePressed(startListening);

  mic = new p5.AudioIn();
  fft = new p5.FFT(0.82, 1024);

  for (let i = 0; i < 90; i++) {
    particles.push(makeParticle());
  }
}

function startListening() {
  userStartAudio();
  mic.start(() => {
    fft.setInput(mic);
    listening = true;
    startButton.html("Listening");
  });
}

function draw() {
  background(228, 78, 5, 28);
  translate(width / 2, height / 2);

  const spectrum = listening ? fft.analyze() : [];
  const bass = listening ? fft.getEnergy("bass") : 0;
  const mid = listening ? fft.getEnergy("mid") : 0;
  const treble = listening ? fft.getEnergy("treble") : 0;
  const level = listening ? mic.getLevel() : 0;

  drawAudioHalo(spectrum, bass, mid, treble);
  updateParticles(level, bass, treble);
  drawCore(level, bass);
  drawStatus(listening);
}

function drawAudioHalo(spectrum, bass, mid, treble) {
  noFill();
  strokeWeight(2);

  for (let i = 0; i < bandCount; i++) {
    const angle = map(i, 0, bandCount, 0, TWO_PI);
    const sampleIndex = floor(map(i, 0, bandCount, 0, spectrum.length - 1));
    const energy = spectrum[sampleIndex] || 0;
    const radius = 88 + map(energy, 0, 255, 0, 165);
    const nextAngle = angle + TWO_PI / bandCount * 0.78;
    const hue = map(i, 0, bandCount, 175, 325) + map(treble, 0, 255, -20, 35);

    stroke(hue, 75, 100, map(energy, 0, 255, 18, 85));
    arc(0, 0, radius * 2, radius * 2, angle, nextAngle);
  }

  stroke(42, 80, 100, map(bass, 0, 255, 25, 90));
  circle(0, 0, 150 + bass * 0.55);
  stroke(315, 65, 100, map(mid, 0, 255, 20, 75));
  circle(0, 0, 210 + mid * 0.42);
}

function updateParticles(level, bass, treble) {
  for (const p of particles) {
    const pulse = 1 + level * 16 + bass * 0.003;
    p.angle += p.speed + treble * 0.00002;
    p.radius += sin(frameCount * 0.02 + p.phase) * 0.08 + level * 12;

    if (p.radius > 310) {
      Object.assign(p, makeParticle());
    }

    const x = cos(p.angle) * p.radius * pulse;
    const y = sin(p.angle) * p.radius * pulse;
    noStroke();
    fill(p.hue + treble * 0.12, 70, 100, p.alpha);
    circle(x, y, p.size + level * 65);
  }
}

function drawCore(level, bass) {
  const coreSize = 42 + level * 520 + bass * 0.12;
  noStroke();
  fill(190, 80, 100, 45);
  circle(0, 0, coreSize * 1.8);
  fill(255, 200, 87, 92);
  circle(0, 0, coreSize);
}

function drawStatus(isListening) {
  resetMatrix();
  fill(159, 179, 200);
  textSize(14);
  textAlign(LEFT, BOTTOM);
  text(isListening ? "Listening to the room audio input" : "Press Start listening and allow microphone access", 24, height - 22);
}

function makeParticle() {
  return {
    angle: random(TWO_PI),
    radius: random(25, 260),
    speed: random(-0.006, 0.009),
    size: random(2, 7),
    hue: random([190, 315, 42, 145]),
    alpha: random(28, 70),
    phase: random(TWO_PI)
  };
}
