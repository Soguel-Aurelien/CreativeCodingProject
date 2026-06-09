let bots = [];
let targets = [];
let selectedTargetRole = 0;
let movementMode = "individual";

const roles = [
  { name: "Yellow", color: [255, 200, 87] },
  { name: "Pink", color: [255, 107, 214] },
  { name: "Blue", color: [104, 232, 255] }
];

function setup() {
  const canvas = createCanvas(760, 460);
  canvas.parent("sketch-container");
  createControls();

  for (let i = 0; i < 9; i++) {
    bots.push({
      pos: createVector(random(width), random(height)),
      vel: p5.Vector.random2D(),
      role: i % 3,
      energy: random(80, 160)
    });
  }

  for (let role = 0; role < roles.length; role++) {
    for (let i = 0; i < 2; i++) {
      targets.push(createTarget(role));
    }
  }
}

function draw() {
  background(4, 6, 17, 80);
  drawTargets();
  const groups = groupBotsByRole();

  for (const bot of bots) {
    const target = getBotGoal(bot, groups);
    const wander = p5.Vector.fromAngle(noise(bot.pos.x * 0.01, bot.pos.y * 0.01, frameCount * 0.01) * TWO_PI * 2).mult(0.18);

    if (target) {
      const desired = p5.Vector.sub(target.pos, bot.pos).setMag(0.28 + bot.role * 0.09);
      bot.vel.add(desired);
    }

    bot.vel.add(wander);
    bot.vel.limit(2.8);
    bot.pos.add(bot.vel);
    bot.energy -= 0.08;

    if (target && target.kind === "target" && (p5.Vector.dist(bot.pos, target.pos) < 26 || bot.energy < 0)) {
      moveTarget(target.item);
      bot.energy = random(90, 170);
    }

    wrap(bot.pos);
    drawBot(bot);
  }
}

function createControls() {
  const controls = document.getElementById("sketch-controls");

  if (!controls) {
    return;
  }

  controls.append(
    createLabel("Target color"),
    createSelect(
      roles.map((role, value) => ({ value, label: role.name })),
      (value) => selectedTargetRole = Number(value)
    ),
    createLabel("Arrows"),
    createSelect(
      [
        { value: "individual", label: "Move individually" },
        { value: "follow", label: "Follow each other" }
      ],
      (value) => movementMode = value
    )
  );
}

function createLabel(text) {
  const label = document.createElement("span");
  label.textContent = text;
  return label;
}

function createSelect(options, onChange) {
  const select = document.createElement("select");
  options.forEach((mode) => {
    const option = document.createElement("option");
    option.value = mode.value;
    option.textContent = mode.label;
    select.appendChild(option);
  });
  select.addEventListener("change", () => onChange(select.value));
  return select;
}

function createTarget(role) {
  return {
    pos: createVector(random(60, width - 60), random(60, height - 60)),
    role
  };
}

function moveTarget(target) {
  target.pos.set(random(60, width - 60), random(60, height - 60));
}

function groupBotsByRole() {
  return roles.map((_, role) => bots.filter((bot) => bot.role === role));
}

function getBotGoal(bot, groups) {
  const sameColorTargets = targets.filter((target) => target.role === bot.role);

  if (movementMode === "follow") {
    const group = groups[bot.role];
    const index = group.indexOf(bot);

    if (index > 0) {
      return { pos: group[index - 1].pos, kind: "bot" };
    }
  }

  if (sameColorTargets.length === 0) {
    return null;
  }

  const nearest = sameColorTargets.reduce((best, target) => {
    const distance = p5.Vector.dist(bot.pos, target.pos);
    return distance < best.distance ? { target, distance } : best;
  }, { target: sameColorTargets[0], distance: Infinity }).target;

  return { pos: nearest.pos, kind: "target", item: nearest };
}

function drawTargets() {
  noFill();
  strokeWeight(1);

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    stroke(...roleColor(t.role, 135));
    circle(t.pos.x, t.pos.y, 22 + sin(frameCount * 0.05 + i) * 8);
    line(t.pos.x - 10, t.pos.y, t.pos.x + 10, t.pos.y);
    line(t.pos.x, t.pos.y - 10, t.pos.x, t.pos.y + 10);
  }
}

function drawBot(bot) {
  push();
  translate(bot.pos.x, bot.pos.y);
  rotate(bot.vel.heading());
  noStroke();
  fill(...roleColor(bot.role));
  triangle(14, 0, -10, -7, -10, 7);
  fill(255, 255, 255, 120);
  circle(-3, 0, 4);
  pop();
}

function roleColor(role, alpha) {
  return alpha === undefined ? roles[role].color : [...roles[role].color, alpha];
}

function wrap(pos) {
  pos.x = (pos.x + width) % width;
  pos.y = (pos.y + height) % height;
}

function mousePressed() {
  if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) {
    return;
  }

  targets.push({
    pos: createVector(mouseX, mouseY),
    role: selectedTargetRole
  });

  if (targets.length > 12) {
    targets.shift();
  }
}
