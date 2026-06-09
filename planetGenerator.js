const numBoxes = 40;
const sideLength = 10;

const minHeight = 1;
const maxHeight = 150;

//scale
const noiseOffset = 100;
const noiseScale = 0.005;
const timeScale = 0.0002;
const rotateScale = 0.00008;

//heights
let seaLevel = 0.4;
const rockLevel = 0.25
const sandLevel = 0.5;
const treeLevel = 0.75;

//color
const rockColour = "#62718E";
const sandColour = "#D4A463";
const grassColour = "#90A944";
const forestColour = "#6D973E";
const seaColour = "#1098A688";
const seaColourSolid = "#1098A6";
const trunkColour = "#886622";
const leafColour = "#468343";

let cam;

let heightScale = 1;
let heightDir = 0.05;
let worldSeed = 12;
let toggleHeightButton;
let newWorldButton;
let terrainMode = "Raise terrain";

function setup() {
  const canvas = createCanvas(760, 460, WEBGL);
  canvas.parent("sketch-container");
  pixelDensity(1);

  const controls = select("#sketch-controls");
  toggleHeightButton = createButton("Flatten terrain");
  toggleHeightButton.parent(controls);
  toggleHeightButton.mousePressed(toggleHeightAnimation);

  newWorldButton = createButton("New world");
  newWorldButton.parent(controls);
  newWorldButton.mousePressed(generateNewWorld);

  cam = createCamera();
  const camHeight = -numBoxes * sideLength * 0.72;
  const orbitRad = numBoxes * sideLength * 1.25;
  cam.setPosition(0, camHeight, orbitRad);
  cam.lookAt(0, 0, 0);

  noiseSeed(worldSeed);
  noStroke();
}

function draw() {
  background(4, 6, 17);
  orbitControl(1.4, 1.4, 0.2);

  const t = millis();

  heightScale = constrain(heightScale + heightDir, 0, 1);

  push();
  rotateY(-t * rotateScale);
  rotateX(0.04);

  ambientLight(90, 120, 150);
  directionalLight(180, 225, 255, -1, 0.7, -1);
  pointLight(255, 107, 214, width * 0.4, -height * 0.8, 220);

  drawTerrain(t);
  drawWorldFrame();
  pop();
}

function keyReleased() {
  if (key === "h" || key === "H") {
    toggleHeightAnimation();
  }
}

function drawTerrain(t) {
  for (let i = 0; i < numBoxes; i++) {
    for (let j = 0; j < numBoxes; j++) {
      drawBox(i * sideLength - numBoxes * sideLength / 2, j * sideLength - numBoxes * sideLength / 2, t);
    }
  }

  if (heightScale !== 0) {
    push();
    const waterHeight = getBoxHeight(seaLevel);
    const waterSize = numBoxes * sideLength - 0.1;
    fill(seaColour);
    translate(-sideLength/2, -waterHeight/2, -sideLength/2);
    box(waterSize, getBoxHeight(seaLevel), waterSize);
    pop();
  }
}

function drawBox(x, z, t) {
  const noiseValue = getNoiseValue(x, z, t);
  let h = getBoxHeight(noiseValue);

  h = max(h, 0.01);

  push();
  translate(x, -h/2, z);
  fill(getColour(noiseValue));

  box(sideLength, h, sideLength);

  if (noiseValue >= treeLevel && heightScale > 0) {
    drawTree(h);
  }

  pop();
}

function drawTree(h) {
  const trunkLength = 10;
  const leafLength = 10;

  push();
  translate(0, -h/2, 0);

  fill(trunkColour);
  translate(0, -trunkLength/2, 0);
  box(trunkLength/4, trunkLength, trunkLength/4);

  fill(leafColour);
  translate(0, -trunkLength/2 - leafLength/2, 0);
  box(leafLength * 3/4, leafLength, leafLength * 3/4);
  translate(0, -leafLength * 3/4, 0);
  box(leafLength/4);

  pop();
}

function getNoiseValue(x, z, time) {
  x = x * noiseScale + noiseOffset;
  z = z * noiseScale + noiseOffset;
  time = time * timeScale + noiseOffset;
  return noise(x, z, time);
}

function getBoxHeight(noiseValue) {
  return map(noiseValue, 0, 1, minHeight, maxHeight) * heightScale;
}

function getColour(noiseValue) {
  if (noiseValue < seaLevel && heightScale === 0) {
    return seaColour;
  }

  if (noiseValue < rockLevel) return rockColour;
  if (noiseValue < sandLevel) return sandColour;
  return lerpColor(color(grassColour), color(forestColour), map(noiseValue, sandLevel, treeLevel, 0, 1));
}

function drawWorldFrame() {
  push();
  noFill();
  stroke(104, 232, 255, 95);
  strokeWeight(1);
  rotateX(HALF_PI);
  pop();
  noStroke();
}

function toggleHeightAnimation() {
  heightDir *= -1;
  terrainMode = heightDir < 0 ? "Raise terrain" : "Flatten terrain";
  toggleHeightButton.html(terrainMode);
}

function generateNewWorld() {
  worldSeed = floor(random(100000));
  noiseSeed(worldSeed);
}
