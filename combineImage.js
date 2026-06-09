/*
In our second laboratory I tried to combine two images together. It works with two layers,
the first one (first Image), which go on top of the other is made transparent to see
the other one, which is layer 2, this one has a bit more alpha than the first one 
to be see underway.
*/

let layerA;
let layerB;
let maskLayer;
let selectedImageA;
let selectedImageB;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  pixelDensity(1);
  layerA = createGraphics(width, height);
  layerB = createGraphics(width, height);
  maskLayer = createGraphics(width, height);
  createDualImageSelector((imageA, imageB) => {
    selectedImageA = imageA;
    selectedImageB = imageB;
  });
}

function drawLayerA() {
  drawImageLayer(layerA, selectedImageA, [5, 8, 20], [104, 232, 255, 35]);
}

function drawLayerB() {
  drawImageLayer(layerB, selectedImageB, [8, 16, 45], [255, 107, 214, 32]);
}

function drawImageLayer(layer, img, bg, overlay) {
  layer.clear();

  if (!img) {
    layer.background(0);
    return;
  }

  layer.background(...bg);
  drawImageCover(layer, img, 0, 0, width, height);
  layer.noStroke();
  layer.fill(...overlay);
  layer.rect(0, 0, width, height);
}

function drawMask() {
  maskLayer.clear();
  maskLayer.noStroke();
  const radius = 120 + sin(frameCount * 0.03) * 48;
  const x = width / 2 + cos(frameCount * 0.018) * 160;
  const y = height / 2 + sin(frameCount * 0.024) * 95;

  for (let r = radius; r > 0; r -= 10) {
    maskLayer.fill(255, map(r, 0, radius, 0, 230));
    maskLayer.circle(x, y, r * 2);
  }
}

function draw() {
  drawLayerA();
  drawLayerB();

  image(layerA, 0, 0);

  if (selectedImageA && selectedImageB) {
    drawMask();
    blendMode(SCREEN);
    image(layerB, 0, 0);
    blendMode(MULTIPLY);
    image(maskLayer, 0, 0);
    blendMode(BLEND);
  }

  noFill();
  stroke(104, 232, 255, 190);
  rect(18, 18, width - 36, height - 36);

  if (!selectedImageA || !selectedImageB) {
    noStroke();
    fill(255, 200, 87);
    textSize(14);
    text("Choose the images folder, then select Image A and Image B.", 26, height - 24);
  }
}
