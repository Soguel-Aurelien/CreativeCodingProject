/*
The pixels lab is made to see life in cubes and not perfect as it is. First the picture is 
cut in blocks from diffferents size depending on the x position of the mouse. The color of
the left hand top pixel is took to be the color of the block and rebuild the image in pixel art
*/

let pixelStep = 14;
let selectedImage;
let imageLayer;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  pixelDensity(1);
  noStroke();
  imageLayer = createGraphics(width, height);
  imageLayer.pixelDensity(1);
  createImageSelector((img) => selectedImage = img);
}

function draw() {
  background(4, 6, 17);
  pixelStep = floor(map(mouseX, 0, width, 6, 26, true));

  if (!selectedImage) {
    background(0);
    return;
  }

  imageLayer.background(4, 6, 17);
  drawImageCover(imageLayer, selectedImage, 0, 0, width, height);
  imageLayer.loadPixels();

  for (let y = 0; y < height; y += pixelStep) {
    for (let x = 0; x < width; x += pixelStep) {
      const index = (y * width + x) * 4;
      const r = imageLayer.pixels[index];
      const g = imageLayer.pixels[index + 1];
      const b = imageLayer.pixels[index + 2];
      const brightness = (r + g + b) / 3;
      const size = map(brightness, 0, 255, pixelStep * 0.45, pixelStep * 1.1);

      fill(r, g, b, 230);
      rect(x, y, size, size);
    }
  }

  fill(255, 200, 87);
  textSize(14);
  text("Select an image from the menu to change the source", 24, height - 24);
}
