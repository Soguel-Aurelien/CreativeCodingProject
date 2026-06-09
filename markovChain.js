const sourceText = `
creative coding creates small machines for surprise. color follows color,
signal follows signal, and each rule opens a new orbit. a system can repeat,
break, recover, mutate, drift, and return with a different rhythm. the sketch
does not explain itself: it generates traces, fragments, echoes, patterns and
possible futures. every word becomes a gate to another word.
`;

let markovIndex = {};
let generated = "";
let generateButton;
let seedInput;
let fileButton;
let fileInput;
let statusMessage = "Using the default source text.";
let currentSourceName = "Default text";

function setup() {
  const canvas = createCanvas(760, 420);
  canvas.parent("sketch-container");
  textFont("monospace");

  markovIndex = buildMarkov(sourceText);

  const controls = select("#sketch-controls");
  seedInput = createInput("creative");
  seedInput.attribute("aria-label", "Starting word");
  seedInput.parent(controls);

  fileButton = createButton("Choose .txt file");
  fileButton.parent(controls);
  fileButton.mousePressed(() => fileInput.click());

  generateButton = createButton("Generate text");
  generateButton.parent(controls);
  generateButton.mousePressed(generateNewText);

  fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".txt,text/plain";
  fileInput.hidden = true;
  fileInput.addEventListener("change", handleTextFile);
  controls.elt.appendChild(fileInput);

  generateNewText();
}

function buildMarkov(text) {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
  const index = {};

  for (let i = 0; i < words.length - 1; i++) {
    const current = words[i];
    index[current] = index[current] || [];
    index[current].push(words[i + 1]);
  }

  return index;
}

function generateNewText() {
  if (Object.keys(markovIndex).length === 0) {
    generated = "Please choose a text file with enough words to build a Markov chain.";
    return;
  }

  generated = generateText(seedInput.value().toLowerCase(), 72);
}

function generateText(seed, length) {
  const words = Object.keys(markovIndex);
  let current = markovIndex[seed] ? seed : random(words);
  const result = [current];

  for (let i = 0; i < length; i++) {
    const options = markovIndex[current];
    current = options && options.length > 0 ? random(options) : random(words);
    result.push(current);
  }

  return result.join(" ");
}

function handleTextFile(event) {
  const file = event.target.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result || "");
    const nextIndex = buildMarkov(text);
    const words = Object.keys(nextIndex);

    if (words.length === 0) {
      statusMessage = "The selected file does not contain enough readable words.";
      generated = "Choose another .txt file to build the Markov chain.";
      return;
    }

    markovIndex = nextIndex;
    currentSourceName = file.name;
    statusMessage = `Built from ${file.name} with ${words.length} starting words.`;
    seedInput.value(words[0]);
    generateNewText();
  };
  reader.readAsText(file);
}

function draw() {
  background(4, 6, 17);
  drawConstellation();

  fill(238, 247, 255);
  textSize(19);
  text("Markov transmission", 34, 48);

  fill(255, 200, 87);
  textSize(12);
  text(`Source: ${currentSourceName}`, 34, 70);

  fill(159, 179, 200);
  textSize(13);
  text(statusMessage, 34, height - 24);

  fill(159, 179, 200);
  textSize(16);
  textWrap(WORD);
  text(generated, 34, 96, width - 68, height - 132);
}

function drawConstellation() {
  stroke(104, 232, 255, 50);
  noFill();
  for (let i = 0; i < 18; i++) {
    const x = noise(i, frameCount * 0.006) * width;
    const y = noise(i + 20, frameCount * 0.006) * height;
    circle(x, y, 4);
    if (i > 0) {
      const px = noise(i - 1, frameCount * 0.006) * width;
      const py = noise(i + 19, frameCount * 0.006) * height;
      line(x, y, px, py);
    }
  }
}
