/*
This filter is a simple image filter same as all filters you could know.
It works with two layers, the original one which is the base picture whitout filer.
The second layer is a copie of the image but with modified color and put on the 
top of the first layer to have this filter effect.
*/
let originalLayer;
let filteredLayer;
let selectedImage;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  pixelDensity(1);
  originalLayer = createGraphics(width, height);
  filteredLayer = createGraphics(width, height);
  createImageSelector((img) => selectedImage = img);
}

function drawOriginal() {
  if (selectedImage) {
    originalLayer.background(5, 8, 20);
    drawImageCover(originalLayer, selectedImage, 0, 0, width, height);
    return;
  }

  originalLayer.background(0);
}

function applyFilter() {
  filteredLayer.image(originalLayer, 0, 0);

  if (!selectedImage) {
    return;
  }

  const strength = 0.55;
  filteredLayer.loadPixels();

  for (let i = 0; i < filteredLayer.pixels.length; i += 4) {
    const r = filteredLayer.pixels[i];
    const g = filteredLayer.pixels[i + 1];
    const b = filteredLayer.pixels[i + 2];
    const average = (r + g + b) / 3;

    filteredLayer.pixels[i] = lerp(r, average, strength * 0.7);
    filteredLayer.pixels[i + 1] = lerp(g, average + 20, strength * 0.55);
    filteredLayer.pixels[i + 2] = lerp(b, 255 - r, strength * 0.35);
  }

  filteredLayer.updatePixels();
}

function draw() {
  drawOriginal();
  applyFilter();
  background(4, 6, 17);

  image(originalLayer, 30, 45, 330, 300);
  image(filteredLayer, 400, 45, 330, 300);

  noFill();
  stroke(104, 232, 255, 160);
  rect(30, 45, 330, 300);
  stroke(255, 107, 214, 160);
  rect(400, 45, 330, 300);

  noStroke();
  fill(238, 247, 255);
  textSize(16);
  text("Original", 30, 375);
  text("Soft filter", 400, 375);
  fill(159, 179, 200);
  text(selectedImage ? "Select an image from the menu to change the source." : "Choose the images folder to show the filter.", 30, 408);
}
