/*
This is my game of life but a with a little touch of chaos in it. I took the original one that 
we made during the module, but I added my own flavor on it. There is no more only 3 rules to 
decide the future state of each cells and there is more states for the cells which can 
affect the game positiv or negativ.
The first role that I added is the killer, if a cell is a killer it has a chance on 70 to kill 
2 cells nearby hissealf, only the bomb are protected. 
The second role is passive, they don't make anything but they can live alone and help normal cells
to reproduce theirself.
The third role is angel, if their is any angel on the map all the killers will be converted to 
passive cells and become cool. 
The last role is the bomb, this one is the most terryfing role, because it could kill all the cells
in a big radius around him within a 10s timer.
*/

function make2DArray(cols, rows) {
  return Array.from({ length: cols }, () => new Array(rows));
}

//grid variables
let grid;
let cols;
let rows;
let resolution = 10;
let generationSpeed = 8;
let lastGenerationTime = 0;
let angelSpawnChance = 10000;
let bombSpawnChance = 200000;
let bombRadius = 300;
let bombDelay = 10000;
let bombCountdownDisplay;

function makeCell(alive = false, isKiller = false, isPassive = false, isAngel = false, isBomb = false, bombSpawnTime = 0) {
  return { alive, isKiller, isPassive, isAngel, isBomb, bombSpawnTime };
}

function setup() {
  let canvas = createCanvas(1000, 1000);
  let canvasContainer = select("#game-of-life-canvas");

  if (canvasContainer) {
    canvas.parent(canvasContainer);
  }

  frameRate(60);
  cols = width / resolution;
  rows = height / resolution;
  lastGenerationTime = millis();
  bombCountdownDisplay = select("#bomb-countdown");
  setupSpeedButtons();

  grid = make2DArray(cols, rows);
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      grid[i][j] = makeCell(floor(random(2)) == 1);
    }
  }
}

function setupSpeedButtons() {
  let buttons = selectAll(".speed-button");

  for (let i = 0; i < buttons.length; i++) {
    buttons[i].mousePressed(function() {
      generationSpeed = int(this.attribute("data-speed"));
      updateSpeedButtons(buttons, this);
    });
  }
}

function updateSpeedButtons(buttons, activeButton) {
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].removeClass("active");
  }

  activeButton.addClass("active");
}

function draw() {
  explodeExpiredBombs(grid);
  background(0);
  drawGrid();
  updateBombCountdownDisplay();

  if (millis() - lastGenerationTime >= 1000 / generationSpeed) {
    updateGeneration();
    lastGenerationTime = millis();
  }
}

function drawGrid() {
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x = i * resolution;
      let y = j * resolution;
      let cell = grid[i][j];

      if (!cell.alive) {
        continue;
      }

      fill(getCellColor(cell));
      stroke(0);
      rect(x, y, resolution - 1, resolution - 1);
    }
  }
}

function getCellColor(cell) {
  if (cell.isBomb) return color(255, 220, 0);
  if (cell.isAngel) return color(90, 190, 255);
  if (cell.isKiller) return color(255, 60, 60);
  if (cell.isPassive) return color(0, 255, 0);
  return color(255);
}

function updateGeneration() {
  let next = make2DArray(cols, rows);

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let state = grid[i][j];
      let neighbors = countNeighbors(grid, i, j);
      let killerNeighbors = countKillerNeighbors(grid, i, j);

      if (!state.alive && neighbors == 3) { //become alive
        next[i][j] = makeBornCell();
      } else if (state.isBomb) { // explode 
        next[i][j] = makeCell(true, false, false, false, true, state.bombSpawnTime);
      } else if (state.isPassive && killerNeighbors > 3) { //passive killed by too many killers
        next[i][j] = makeCell();
      } else if (state.alive && neighbors == 0) { //alone cell
        if (state.isKiller || state.isPassive || state.isAngel) {
          next[i][j] = makeCell(true, state.isKiller, state.isPassive, state.isAngel);
        } else {
          next[i][j] = makeAloneCell();
        }
      } else if (state.alive && (neighbors < 2 || neighbors > 3)) { //die
        next[i][j] = makeCell();
      } else if (state.alive) {
        next[i][j] = makeCell(state.alive, state.isKiller, state.isPassive, state.isAngel, state.isBomb);
      } else {
        next[i][j] = makeCell();
      }

    }
  }

  if (hasAngel(next)) {
    convertKillersToPassive(next);
  }

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (next[i][j].isKiller) {
        kill(next, i, j);
      }
    }
  }

  grid = next;
}

function makeBornCell() {
  if (floor(random(bombSpawnChance)) == 0) {
    return makeCell(true, false, false, false, true, millis());
  }

  return makeCell(true);
}

function makeAloneCell() {
  if (floor(random(bombSpawnChance)) == 0) {
    return makeCell(true, false, false, false, true, millis());
  }

  if (floor(random(angelSpawnChance)) == 0) {
    return makeCell(true, false, false, true);
  }

  if (floor(random(3)) == 0) {
    return makeCell(true, false, true);
  }

  return makeCell(true, true);
}

function countNeighbors(grid, x, y) {
  return countNearbyCells(grid, x, y, (cell) => cell.alive);
}

function countKillerNeighbors(grid, x, y) {
  return countNearbyCells(grid, x, y, (cell) => cell.alive && cell.isKiller);
}

function countNearbyCells(grid, x, y, test) {
  let sum = 0;
  for (let i = -1; i < 2; i++) {
    for (let j = -1; j < 2; j++) {
      if (i == 0 && j == 0) {
        continue;
      }

      let col = (x + i + cols) % cols;
      let row = (y + j + rows) % rows;
      if (test(grid[col][row])) {
        sum++;
      }
    }
  }
  return sum;
}

function kill(next, x, y){
  let chanceToKill = floor(random(70));

  if (chanceToKill == 67) {
    let targetX = (x + 1) % cols;
    let targetY = (y - 1 + rows) % rows;
    killCell(next, targetX, y);
    killCell(next, x, targetY);
  }
}

function killCell(next, x, y) {
  if (!next[x][y].isBomb) {
    next[x][y] = makeCell();
  }
}

function updateBombCountdownDisplay() {
  if (!bombCountdownDisplay) {
    return;
  }

  let closestBombTime = getClosestBombTimeLeft();

  if (closestBombTime == null) {
    bombCountdownDisplay.html("Bomb: --");
  } else {
    bombCountdownDisplay.html("Bomb: " + closestBombTime + "s");
  }
}

function getClosestBombTimeLeft() {
  let closestTime = null;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (grid[i][j].alive && grid[i][j].isBomb) {
        let timeLeft = max(0, ceil((bombDelay - (millis() - grid[i][j].bombSpawnTime)) / 1000));

        if (closestTime == null || timeLeft < closestTime) {
          closestTime = timeLeft;
        }
      }
    }
  }

  return closestTime;
}

function explodeExpiredBombs(targetGrid) {
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (targetGrid[i][j].alive && targetGrid[i][j].isBomb && millis() - targetGrid[i][j].bombSpawnTime >= bombDelay) {
        explode(targetGrid, i, j);
      }
    }
  }
}

function explode(targetGrid, bombX, bombY) {
  let radiusInCells = bombRadius / resolution;

  for (let i = -radiusInCells; i <= radiusInCells; i++) {
    for (let j = -radiusInCells; j <= radiusInCells; j++) {
      if (i * i + j * j <= radiusInCells * radiusInCells) {
        let col = (bombX + i + cols) % cols;
        let row = (bombY + j + rows) % rows;
        targetGrid[col][row] = makeCell();
      }
    }
  }
}

function hasAngel(grid) {
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (grid[i][j].alive && grid[i][j].isAngel) {
        return true;
      }
    }
  }
  return false;
}

function convertKillersToPassive(grid) {
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (grid[i][j].alive && grid[i][j].isKiller) {
        grid[i][j] = makeCell(true, false, true);
      }
    }
  }
}
