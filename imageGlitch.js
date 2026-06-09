/*
This glitch effect works like that: the picture is drawn on the canva and covered by a 
filtered layer wich move horizontally in the time and do this rgb effect.
*/

let sourceLayer;
let selectedImage;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  pixelDensity(1);
  sourceLayer = createGraphics(width, height);
  createImageSelector((img) => selectedImage = img);
}

function drawSource() {
  if (selectedImage) {
    sourceLayer.background(0, 0, 0);
    drawImageCover(sourceLayer, selectedImage, 0, 0, width, height);
    return;
  }

  sourceLayer.background(0);
}

function draw() {
  drawSource();
  background(0);

  if (!selectedImage) {
    image(sourceLayer, 0, 0);
    return;
  }

  const slices = 38;
  const sliceH = height / slices;
  for (let i = 0; i < slices; i++) {
    const y = i * sliceH;
    const offset = sin(frameCount * 0.04 + i * 0.8) * 12 + random(-2, 2);
    copy(sourceLayer, 0, y, width, sliceH + 2, offset, y, width, sliceH + 2);
  }

  blendMode(ADD);
  tint(255, 80, 120, 55);
  image(sourceLayer, -3, 0);
  tint(60, 220, 255, 50);
  image(sourceLayer, 4, 0);
  noTint();
  blendMode(BLEND);

  for (let i = 0; i < 4; i++) {
    fill(random([color(104, 232, 255, 90), color(255, 107, 214, 90), color(255, 200, 87, 70)]));
    noStroke();
    rect(random(width), random(height), random(50, 180), random(2, 10));
  }
}
