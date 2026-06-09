/*
The third lab is one of my favorite because I coded it in the firsts weeks of the module.
It works withe waves and perlin noise. In the first part I created a grid, which I filled 
out with blocks that i iterate trought 8 by 8 to don't calculate too many pixels. 
After that I defined the vertical and horizontal wave which should be different to not
look too symetrical. If you move your mouse horizontally both of the values are 
influenced by multiplicator aded on the position of the mouse. 
The perlin noise is used to create the pattern of the grid and manage the time.
To make things look more organised I used a threshold to draw 4 waves on eache lines.
*/
let cellSize = 8;

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  noStroke();
}

function draw() {
  background(0, 0, 0);
  const mouseInfluence = map(mouseX, 0, width, 0.3, 1.8, true);

  for (let y = 0; y < height; y += cellSize) {
    for (let x = 0; x < width; x += cellSize) {
      const wave = sin(x * 0.03 + frameCount * 0.05) + cos(y * 0.035 - frameCount * 0.04);
      const field = noise(x * 0.012, y * 0.012, frameCount * 0.015);
      const value = (wave * 0.25 + field) * mouseInfluence;
      const threshold = ((x / cellSize + y / cellSize) % 4) / 4;

      if (value > threshold) {
        const hueShift = map(value, 0, 2, 0, 1, true);
        fill(lerpColor(color(104, 232, 255), color(255, 107, 214), hueShift));
        rect(x, y, cellSize - 1, cellSize - 1);
      }
    }
  }

  fill(255, 200, 87);
  rect(24, height - 36, map(mouseInfluence, 0.3, 1.8, 60, 210), 5);
}
