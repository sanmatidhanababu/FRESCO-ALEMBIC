const canvas = document.querySelector("#game-canvas");

if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("The game canvas could not be found.");
}

const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Your browser could not create a 2D canvas context.");
}

const width = canvas.width;
const height = canvas.height;
const player = {
  x: 145,
  y: 507,
  speed: 175,
  walking: false,
  quietWalking: false,
  facing: 1,
  target: null,
  pendingInteraction: false
};
const sentries = [
  { x: 215, y: 493, minX: 165, maxX: 475, direction: 1, speed: 34, mode: "patrol", alertTimer: 0 },
  { x: 745, y: 493, minX: 485, maxX: 795, direction: -1, speed: 32, mode: "patrol", alertTimer: 0 }
];
const stealth = {
  noise: 0
};
const PLASTER_DRY_TIME = 180;
const LEVEL2_PLASTER_DRY_TIME = 120;
const LEVEL3_PLASTER_DRY_TIME = 75;
const LEVEL3_CHAMBER_RANGES = [
  [64, 72],
  [68, 76],
  [72, 80]
];
let activePlasterDryTime = PLASTER_DRY_TIME;
const plaster = {
  remaining: PLASTER_DRY_TIME,
  dryness: 0,
  expired: false
};
const level2State = {
  leftDone: false,
  rightDone: false,
  baselineCollected: 0
};
const level3State = {
  baselineCollected: 0
};
const networkNodes = [
  [390, 365],
  [478, 365],
  [540, 365],
  [570, 365],
  [615, 332]
];
const AMBIENT_TEMPERATURE = 20;
const SAFE_TEMPERATURE_MIN = 60;
const SAFE_TEMPERATURE_MAX = 82;
const HIGH_TEMPERATURE = 75;
const DANGER_TEMPERATURE = 90;
const SAFETY_CUTOFF_TEMPERATURE = 96;
const MAX_TEMPERATURE = 100;
const PURE_ELIXIR_REWARD = 100;
const STORAGE_FLASK_VIAL_AMOUNT = 0.14;
const apparatus = {
  powered: false,
  leftHeat: false,
  leftIntensity: 50,
  leftTemperature: AMBIENT_TEMPERATURE,
  leftTripped: false,
  rightHeat: false,
  rightIntensity: 50,
  rightTemperature: AMBIENT_TEMPERATURE,
  rightTripped: false,
  valveOpen: true,
  condenserOn: false,
  collectorOpen: true,
  collectionProgress: 0,
  batchPure: true,
  pureCollected: 0,
  impureCollected: 0,
  score: 0,
  feedbackTime: 0,
  lastBatchPure: false
};

function isNetworkFlowing() {
  return apparatus.powered &&
    apparatus.valveOpen &&
    apparatus.collectorOpen &&
    (apparatus.leftHeat || apparatus.rightHeat);
}

function isCondensing() {
  return isNetworkFlowing() && apparatus.condenserOn;
}

function areActiveHeatersInSafeRange() {
  return (!apparatus.leftHeat ||
      (apparatus.leftTemperature >= SAFE_TEMPERATURE_MIN && apparatus.leftTemperature <= SAFE_TEMPERATURE_MAX)) &&
    (!apparatus.rightHeat ||
      (apparatus.rightTemperature >= SAFE_TEMPERATURE_MIN && apparatus.rightTemperature <= SAFE_TEMPERATURE_MAX));
}

function isPureConfiguration() {
  return isCondensing() && apparatus.leftHeat !== apparatus.rightHeat;
}

function isPureRecipe() {
  return isPureConfiguration() && areActiveHeatersInSafeRange();
}

function isHeaterOverTemperature() {
  return (apparatus.leftHeat && apparatus.leftTemperature > SAFE_TEMPERATURE_MAX) ||
    (apparatus.rightHeat && apparatus.rightTemperature > SAFE_TEMPERATURE_MAX);
}

const tableLegs = [
  { left: 82, right: 120, top: 444, bottom: 540 },
  { left: 840, right: 878, top: 444, bottom: 540 }
];
const motes = [
  [95, 186, 1.4, 0.2],
  [159, 242, 2, 1.1],
  [223, 166, 1.2, 2.5],
  [326, 228, 1.5, 0.8],
  [379, 177, 1.1, 2.1],
  [601, 155, 1.7, 1.8],
  [685, 215, 1.2, 0.4],
  [764, 173, 1.8, 2.7],
  [851, 239, 1.3, 1.4],
  [441, 300, 1.4, 0.1],
  [540, 296, 1.1, 2.9]
];

function domePath(ctx) {
  ctx.beginPath();
  ctx.moveTo(201, 286);
  ctx.quadraticCurveTo(212, 72, 480, 38);
  ctx.quadraticCurveTo(748, 72, 759, 286);
  ctx.closePath();
}

function drawWorkshop(time = 0) {
  const ctx = context;
  ctx.clearRect(0, 0, width, height);

  const wall = ctx.createLinearGradient(0, 0, width, height);
  wall.addColorStop(0, "#24304d");
  wall.addColorStop(0.48, "#3b435c");
  wall.addColorStop(1, "#20263d");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, height);

  drawDome(ctx);
  drawWallArchitecture(ctx);
  drawLightShafts(ctx);
  drawScaffolding(ctx);
  drawWallMosaics(ctx);
  drawShelves(ctx);
  drawFloor(ctx);
  drawWorkbench(ctx);
  drawNetworkLines(ctx, time);
  drawAlembic(ctx, 478, 383, time);
  drawSideEquipment(ctx, time);
  drawHeatingChamber(
    ctx,
    390,
    391,
    apparatus.leftHeat,
    time,
    apparatus.leftTemperature,
    apparatus.leftIntensity,
    apparatus.leftTripped
  );
  drawHeatingChamber(
    ctx,
    540,
    391,
    apparatus.rightHeat,
    time,
    apparatus.rightTemperature,
    apparatus.rightIntensity,
    apparatus.rightTripped
  );
  drawNetworkHardware(ctx, time);
  drawCondensationEffects(ctx, time);
  drawSentries(ctx, time);
  drawPlayer(ctx, player, time);
  drawAmbientMotes(ctx, time);
  drawVignette(ctx);
}

function drawDome(ctx) {
  ctx.save();
  domePath(ctx);
  const fresco = ctx.createLinearGradient(0, 38, 0, 286);
  fresco.addColorStop(0, "#6a7894");
  fresco.addColorStop(0.42, "#405680");
  fresco.addColorStop(0.76, "#8b665e");
  fresco.addColorStop(1, "#d0a96b");
  ctx.fillStyle = fresco;
  ctx.fill();
  ctx.clip();

  const centerGlow = ctx.createRadialGradient(480, 158, 12, 480, 158, 220);
  centerGlow.addColorStop(0, "rgba(227, 194, 124, 0.43)");
  centerGlow.addColorStop(0.44, "rgba(191, 146, 96, 0.18)");
  centerGlow.addColorStop(1, "rgba(32, 43, 74, 0.26)");
  ctx.fillStyle = centerGlow;
  ctx.fillRect(201, 38, 558, 248);

  ctx.lineWidth = 1;
  for (let i = 0; i < 15; i += 1) {
    const radiusX = 38 + i * 17;
    const radiusY = 34 + i * 14;
    ctx.beginPath();
    ctx.ellipse(480, 277, radiusX, radiusY, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = i % 3 === 0
      ? "rgba(241, 205, 132, 0.38)"
      : "rgba(224, 216, 192, 0.16)";
    ctx.stroke();
  }

  for (let i = 0; i <= 12; i += 1) {
    const angle = Math.PI + (Math.PI * i) / 12;
    const x = 480 + Math.cos(angle) * 270;
    const y = 277 + Math.sin(angle) * 240;
    ctx.beginPath();
    ctx.moveTo(480, 277);
    ctx.lineTo(x, y);
    ctx.strokeStyle = i % 3 === 0
      ? "rgba(241, 205, 132, 0.36)"
      : "rgba(224, 216, 192, 0.13)";
    ctx.stroke();
  }

  drawFrescoFigures(ctx);
  drawRosette(ctx, 480, 141, 45);
  drawDomeStars(ctx);
  ctx.restore();

  domePath(ctx);
  ctx.strokeStyle = "#d7b66e";
  ctx.lineWidth = 8;
  ctx.stroke();
  domePath(ctx);
  ctx.strokeStyle = "rgba(255, 232, 177, 0.72)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  drawDomeMosaic(ctx);
}

function drawFrescoFigures(ctx) {
  const figures = [
    [352, 186, -0.5],
    [608, 186, 0.5],
    [309, 223, -0.28],
    [651, 223, 0.28]
  ];

  figures.forEach(([x, y, angle], index) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = index % 2 === 0
      ? "rgba(139, 72, 59, 0.66)"
      : "rgba(54, 75, 116, 0.74)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-12, -3, 13, 5, -0.38, 0, Math.PI * 2);
    ctx.ellipse(12, -3, 13, 5, 0.38, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(231, 201, 143, 0.48)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -23, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#d7b66e";
    ctx.fill();
    ctx.restore();
  });
}

function drawRosette(ctx, x, y, radius) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(167, 73, 57, 0.7)";
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.56, radius * 0.2, radius * 0.49, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.37, 0, Math.PI * 2);
  ctx.fillStyle = "#e5c783";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.21, 0, Math.PI * 2);
  ctx.fillStyle = "#344b7c";
  ctx.fill();
  ctx.restore();
}

function drawDomeStars(ctx) {
  const stars = [
    [408, 92, 4],
    [550, 94, 3],
    [382, 135, 2.5],
    [578, 138, 2.5],
    [447, 211, 3],
    [514, 207, 3],
    [480, 74, 2.5]
  ];

  stars.forEach(([x, y, radius], index) => {
    drawStar(ctx, x, y, radius, index % 2 === 0 ? "#f1d38e" : "#f0ddbc");
  });
}

function drawStar(ctx, x, y, radius, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (Math.PI * i) / 4;
    const pointRadius = i % 2 === 0 ? radius : radius * 0.28;
    const px = Math.cos(angle) * pointRadius;
    const py = Math.sin(angle) * pointRadius;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawDomeMosaic(ctx) {
  const colors = ["#bb684e", "#d8b66a", "#4b6791", "#e4d4ad", "#7e5269"];
  for (let i = 0; i < 40; i += 1) {
    const angle = Math.PI + (Math.PI * i) / 39;
    const x = 480 + Math.cos(angle) * 268;
    const y = 276 + Math.sin(angle) * 238;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-4.5, -3, 9, 6);
    ctx.strokeStyle = "rgba(255, 235, 190, 0.74)";
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-4.5, -3, 9, 6);
    ctx.restore();
  }
}

function drawWallArchitecture(ctx) {
  const wallWash = ctx.createLinearGradient(0, 260, 0, 355);
  wallWash.addColorStop(0, "rgba(201, 161, 104, 0.15)");
  wallWash.addColorStop(1, "rgba(28, 35, 54, 0)");
  ctx.fillStyle = wallWash;
  ctx.fillRect(0, 270, width, 90);

  [33, 174, 786, 927].forEach((x, index) => drawColumn(ctx, x, index % 2 === 0));

  ctx.fillStyle = "rgba(19, 25, 40, 0.42)";
  ctx.fillRect(0, 285, 960, 24);
  ctx.fillStyle = "#c3a25f";
  ctx.fillRect(0, 284, 960, 2);
  ctx.fillStyle = "rgba(242, 216, 160, 0.55)";
  ctx.fillRect(0, 307, 960, 1);
}

function drawColumn(ctx, x, fluted) {
  const column = ctx.createLinearGradient(x, 0, x + 34, 0);
  column.addColorStop(0, "#5d5360");
  column.addColorStop(0.3, "#c0a87c");
  column.addColorStop(0.53, "#e1cfaa");
  column.addColorStop(1, "#655969");
  ctx.fillStyle = column;
  ctx.fillRect(x, 77, 34, 290);

  if (fluted) {
    ctx.strokeStyle = "rgba(63, 56, 69, 0.34)";
    ctx.lineWidth = 1;
    [x + 8, x + 17, x + 26].forEach((fluteX) => {
      ctx.beginPath();
      ctx.moveTo(fluteX, 91);
      ctx.lineTo(fluteX, 356);
      ctx.stroke();
    });
  }

  ctx.fillStyle = "#dfc786";
  ctx.fillRect(x - 6, 70, 46, 10);
  ctx.fillRect(x - 8, 355, 50, 12);
  ctx.fillStyle = "rgba(90, 60, 57, 0.55)";
  ctx.fillRect(x - 8, 366, 50, 5);
  drawRosette(ctx, x + 17, 84, 8);
}

function drawLightShafts(ctx) {
  const glow = ctx.createRadialGradient(480, 275, 15, 480, 275, 340);
  glow.addColorStop(0, "rgba(246, 202, 119, 0.22)");
  glow.addColorStop(0.55, "rgba(229, 181, 112, 0.08)");
  glow.addColorStop(1, "rgba(229, 181, 112, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(140, 80, 680, 370);

  ctx.save();
  ctx.globalAlpha = 0.075;
  ctx.fillStyle = "#f0d08a";
  ctx.beginPath();
  ctx.moveTo(432, 218);
  ctx.lineTo(468, 218);
  ctx.lineTo(366, 388);
  ctx.lineTo(287, 388);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(508, 218);
  ctx.lineTo(535, 218);
  ctx.lineTo(696, 388);
  ctx.lineTo(622, 388);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawScaffolding(ctx) {
  const posts = [214, 270, 326, 382, 438, 494, 550, 606, 662, 718, 774];
  const deckLevels = [150, 206, 262, 318];

  ctx.save();
  ctx.lineCap = "square";
  posts.forEach((x, index) => {
    const domeHeight = 45 + ((x - 480) / 276) ** 2 * 231;
    const top = Math.max(66, domeHeight);

    ctx.strokeStyle = "rgba(34, 27, 28, 0.72)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x + 3, top);
    ctx.lineTo(x + 3, 337);
    ctx.stroke();

    ctx.strokeStyle = index % 2 === 0 ? "#80583f" : "#986c48";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, 337);
    ctx.stroke();

    ctx.strokeStyle = "rgba(232, 190, 119, 0.58)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 1, top + 5);
    ctx.lineTo(x - 1, 333);
    ctx.stroke();
  });

  deckLevels.forEach((y, levelIndex) => {
    ctx.strokeStyle = "rgba(32, 25, 27, 0.7)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(196, y + 3);
    ctx.lineTo(786, y + 3);
    ctx.stroke();

    ctx.strokeStyle = levelIndex % 2 === 0 ? "#9a7049" : "#7c563e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(196, y);
    ctx.lineTo(786, y);
    ctx.stroke();
    ctx.strokeStyle = "rgba(237, 196, 126, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(198, y - 2);
    ctx.lineTo(784, y - 2);
    ctx.stroke();
  });

  for (let i = 0; i < posts.length - 1; i += 1) {
    const x = posts[i];
    const nextX = posts[i + 1];
    const low = deckLevels[2];
    const high = deckLevels[1];
    ctx.strokeStyle = "rgba(110, 73, 49, 0.9)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    if (i % 2 === 0) {
      ctx.moveTo(x, low);
      ctx.lineTo(nextX, high);
    } else {
      ctx.moveTo(x, high);
      ctx.lineTo(nextX, low);
    }
    ctx.stroke();
  }

  drawScaffoldPlanks(ctx, 240, 148, 180);
  drawScaffoldPlanks(ctx, 540, 204, 190);
  drawScaffoldLadders(ctx, 301, 207, 72);
  drawScaffoldLadders(ctx, 636, 151, 87);

  if (plaster.dryness > 0.02) {
    const dustAlpha = plaster.dryness * 0.24;
    const red = Math.round(186 + plaster.dryness * 46);
    const green = Math.round(196 + plaster.dryness * 28);
    const blue = Math.round(194 + plaster.dryness * 10);
    ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${dustAlpha.toFixed(3)})`;
    ctx.fillRect(196, 144, 590, 193);

    if (plaster.dryness > 0.45) {
      const crackAlpha = Math.min(0.65, (plaster.dryness - 0.45) * 1.15);
      ctx.strokeStyle = `rgba(92, 74, 58, ${crackAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(260, 156);
      ctx.lineTo(278, 182);
      ctx.lineTo(272, 204);
      ctx.moveTo(472, 162);
      ctx.lineTo(488, 194);
      ctx.lineTo(478, 224);
      ctx.moveTo(682, 174);
      ctx.lineTo(668, 208);
      ctx.lineTo(676, 238);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawScaffoldPlanks(ctx, x, y, plankWidth) {
  const plank = ctx.createLinearGradient(0, y - 5, 0, y + 7);
  plank.addColorStop(0, "#d0a36b");
  plank.addColorStop(0.48, "#80553b");
  plank.addColorStop(1, "#4b3935");
  ctx.fillStyle = plank;
  ctx.fillRect(x, y - 5, plankWidth, 12);
  ctx.strokeStyle = "rgba(245, 207, 145, 0.5)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y - 5, plankWidth, 12);
  [x + 14, x + plankWidth - 14].forEach((nailX) => {
    ctx.beginPath();
    ctx.arc(nailX, y, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = "#d9bd81";
    ctx.fill();
  });
}

function drawScaffoldLadders(ctx, x, y, ladderHeight) {
  ctx.strokeStyle = "#80583f";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 29, y + ladderHeight);
  ctx.moveTo(x + 17, y);
  ctx.lineTo(x + 46, y + ladderHeight);
  ctx.stroke();

  ctx.strokeStyle = "rgba(230, 190, 126, 0.7)";
  ctx.lineWidth = 2;
  for (let rung = 1; rung < 5; rung += 1) {
    const rungY = y + (ladderHeight * rung) / 5;
    const rungX = x + (29 * rung) / 5;
    ctx.beginPath();
    ctx.moveTo(rungX, rungY);
    ctx.lineTo(rungX + 17, rungY);
    ctx.stroke();
  }
}

function drawWallMosaics(ctx) {
  drawMosaicBand(ctx, 0, 312, 960, 13);
  drawMosaicBand(ctx, 0, 328, 960, 9, true);
}

function drawMosaicBand(ctx, x, y, bandWidth, tileSize, alternate = false) {
  const colors = ["#b95f4a", "#d4b66f", "#485f8c", "#e1d1aa", "#745065"];
  ctx.fillStyle = "rgba(29, 34, 50, 0.78)";
  ctx.fillRect(x, y - 2, bandWidth, tileSize + 4);
  ctx.fillStyle = "#cfad67";
  ctx.fillRect(x, y - 2, bandWidth, 1);
  ctx.fillRect(x, y + tileSize + 1, bandWidth, 1);

  const spacing = tileSize * 1.25;
  for (let tileX = x + 6; tileX < x + bandWidth - 4; tileX += spacing) {
    ctx.save();
    ctx.translate(tileX, y + tileSize / 2);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = colors[Math.floor((tileX - x) / spacing) % colors.length];
    const size = alternate ? tileSize * 0.47 : tileSize * 0.63;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.strokeStyle = "rgba(249, 227, 178, 0.7)";
    ctx.lineWidth = 0.6;
    ctx.strokeRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  }
}

function drawShelves(ctx) {
  drawShelf(ctx, 46, 210, 132, false);
  drawShelf(ctx, 782, 208, 132, true);
}

function drawShelf(ctx, x, y, shelfWidth, mirrored) {
  ctx.save();
  if (mirrored) {
    ctx.translate(x * 2 + shelfWidth, 0);
    ctx.scale(-1, 1);
  }

  ctx.fillStyle = "rgba(19, 23, 36, 0.55)";
  ctx.fillRect(x + 8, y + 6, shelfWidth, 72);
  ctx.fillStyle = "#604538";
  ctx.fillRect(x, y + 45, shelfWidth + 12, 8);
  ctx.fillStyle = "#c1a06a";
  ctx.fillRect(x, y + 44, shelfWidth + 12, 2);
  ctx.fillStyle = "#72513d";
  ctx.fillRect(x + 12, y + 52, 7, 47);
  ctx.fillRect(x + shelfWidth - 4, y + 52, 7, 47);

  drawCeramicJar(ctx, x + 12, y + 18, 23, 28, "#9a6651");
  drawCeramicJar(ctx, x + 46, y + 25, 20, 21, "#668079");
  drawCeramicJar(ctx, x + 81, y + 11, 27, 35, "#aa8051");
  drawSmallBottle(ctx, x + 114, y + 25, 15, 22, "#718da0");
  drawRosette(ctx, x + 65, y + 48, 7);
  ctx.restore();
}

function drawCeramicJar(ctx, x, y, jarWidth, jarHeight, color) {
  const glaze = ctx.createLinearGradient(x, y, x + jarWidth, y);
  glaze.addColorStop(0, "rgba(35, 34, 44, 0.72)");
  glaze.addColorStop(0.28, color);
  glaze.addColorStop(0.72, color);
  glaze.addColorStop(1, "rgba(35, 34, 44, 0.72)");
  ctx.fillStyle = glaze;
  ctx.beginPath();
  ctx.moveTo(x + jarWidth * 0.24, y + 7);
  ctx.lineTo(x + jarWidth * 0.76, y + 7);
  ctx.lineTo(x + jarWidth * 0.83, y + jarHeight * 0.35);
  ctx.quadraticCurveTo(x + jarWidth, y + jarHeight * 0.82, x + jarWidth * 0.72, y + jarHeight);
  ctx.lineTo(x + jarWidth * 0.28, y + jarHeight);
  ctx.quadraticCurveTo(x, y + jarHeight * 0.82, x + jarWidth * 0.17, y + jarHeight * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#d7bc7a";
  ctx.fillRect(x + jarWidth * 0.2, y + 4, jarWidth * 0.6, 4);
  ctx.fillStyle = "rgba(255, 235, 195, 0.36)";
  ctx.fillRect(x + jarWidth * 0.28, y + 12, 2, jarHeight * 0.52);
}

function drawSmallBottle(ctx, x, baseY, bottleWidth, bottleHeight, liquidColor, liquidAmount = 0.3) {
  const neck = bottleWidth * 0.28;
  const top = baseY - bottleHeight;
  const bodyTop = top + bottleHeight * 0.28;
  ctx.beginPath();
  ctx.moveTo(x + bottleWidth / 2 - neck / 2, top);
  ctx.lineTo(x + bottleWidth / 2 + neck / 2, top);
  ctx.lineTo(x + bottleWidth / 2 + neck / 2, bodyTop);
  ctx.quadraticCurveTo(x + bottleWidth, bodyTop + 2, x + bottleWidth, baseY - 4);
  ctx.quadraticCurveTo(x + bottleWidth, baseY, x + bottleWidth * 0.78, baseY);
  ctx.lineTo(x + bottleWidth * 0.22, baseY);
  ctx.quadraticCurveTo(x, baseY, x, baseY - 4);
  ctx.quadraticCurveTo(x, bodyTop + 2, x + bottleWidth / 2 - neck / 2, bodyTop);
  ctx.closePath();
  const glass = ctx.createLinearGradient(x, 0, x + bottleWidth, 0);
  glass.addColorStop(0, "rgba(202, 227, 216, 0.22)");
  glass.addColorStop(0.5, "rgba(219, 237, 215, 0.72)");
  glass.addColorStop(1, "rgba(202, 227, 216, 0.24)");
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = "rgba(244, 232, 196, 0.8)";
  ctx.lineWidth = 1;
  ctx.stroke();
  const fillHeight = bottleHeight * Math.max(0, Math.min(0.82, liquidAmount));
  ctx.save();
  ctx.clip();
  if (fillHeight > 0) {
    ctx.fillStyle = liquidColor;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(x + 2, baseY - fillHeight, bottleWidth - 4, fillHeight);
  }
  ctx.restore();
  ctx.fillStyle = "#d4b775";
  ctx.fillRect(x + bottleWidth / 2 - neck / 2 - 2, top - 2, neck + 4, 3);
}

function drawFloor(ctx) {
  const floor = ctx.createLinearGradient(0, 446, 0, height);
  floor.addColorStop(0, "#57483e");
  floor.addColorStop(1, "#292a32");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 446, width, height - 446);

  ctx.strokeStyle = "rgba(218, 189, 133, 0.14)";
  ctx.lineWidth = 1;
  [456, 476, 504, 536].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  });
  [40, 170, 330, 480, 630, 790, 920].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(480 + (x - 480) * 0.18, 446);
    ctx.lineTo(x, height);
    ctx.stroke();
  });
}

function drawNetworkLines(ctx, time) {
  const ready = apparatus.powered && apparatus.valveOpen && apparatus.collectorOpen;
  const flowing = isNetworkFlowing();
  const flowRgb = isPureRecipe() ? [122, 244, 201] : isCondensing() ? [242, 177, 101] : [244, 195, 111];
  const flowColor = `rgba(${flowRgb.join(", ")}, 0.96)`;
  const plaster = ctx.createLinearGradient(0, 348, 0, 383);

  ctx.save();
  plaster.addColorStop(0, "#d5c49b");
  plaster.addColorStop(0.5, "#aa9673");
  plaster.addColorStop(1, "#786c5b");
  ctx.fillStyle = plaster;
  ctx.beginPath();
  ctx.roundRect(350, 348, 302, 35, 3);
  ctx.fill();
  ctx.strokeStyle = "rgba(53, 43, 39, 0.86)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const mosaicColors = ["#a94f43", "#d9bd76", "#465d86", "#eee0bb", "#755268"];
  for (let index = 0; index < 17; index += 1) {
    const x = 359 + index * 17.4;
    [352, 379].forEach((y, row) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = mosaicColors[(index + row) % mosaicColors.length];
      ctx.fillRect(-3, -3, 6, 6);
      ctx.strokeStyle = "rgba(255, 237, 194, 0.78)";
      ctx.lineWidth = 0.65;
      ctx.strokeRect(-3, -3, 6, 6);
      ctx.restore();
    });
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  traceNetworkPipes(ctx);
  ctx.strokeStyle = "rgba(34, 31, 35, 0.88)";
  ctx.lineWidth = 9;
  ctx.stroke();

  traceNetworkPipes(ctx);
  const copper = ctx.createLinearGradient(0, 360, 0, 372);
  copper.addColorStop(0, "#f0d08c");
  copper.addColorStop(0.45, "#99653f");
  copper.addColorStop(1, "#e1b96e");
  ctx.strokeStyle = copper;
  ctx.lineWidth = 5;
  ctx.stroke();

  if (ready) {
    traceNetworkPipes(ctx);
    ctx.strokeStyle = flowing ? flowColor : "rgba(248, 218, 151, 0.86)";
    ctx.lineWidth = 2;
    ctx.setLineDash(flowing ? [4, 8] : []);
    ctx.lineDashOffset = -time * 24;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = "rgba(235, 205, 142, 0.82)";
  ctx.lineWidth = 2;
  [[378, 365], [402, 365], [527, 365], [552, 365], [570, 352], [590, 332]].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 7, Math.PI / 2, 0, Math.PI * 2);
    ctx.stroke();
  });

  networkNodes.forEach(([x, y], index) => {
    const pulse = flowing ? 0.72 + Math.sin(time * 5 - index) * 0.2 : 0.48;
    ctx.fillStyle = flowing
      ? `rgba(${flowRgb.join(", ")}, ${pulse})`
      : "rgba(213, 171, 105, 0.78)";
    ctx.beginPath();
    ctx.arc(x, y, flowing ? 3.5 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function traceNetworkPipes(ctx) {
  ctx.beginPath();
  ctx.moveTo(390, 389);
  ctx.lineTo(390, 365);
  ctx.lineTo(478, 365);
  ctx.lineTo(540, 365);
  ctx.lineTo(570, 365);
  ctx.lineTo(570, 342);
  ctx.quadraticCurveTo(570, 332, 580, 332);
  ctx.lineTo(615, 332);
  ctx.moveTo(540, 365);
  ctx.lineTo(540, 389);
}

function drawHeatingChamber(ctx, x, baseY, heated, time, temperature, intensity, tripped) {
  ctx.save();
  ctx.fillStyle = "rgba(28, 25, 27, 0.42)";
  ctx.beginPath();
  ctx.ellipse(x, baseY + 2, 23, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const ceramic = ctx.createLinearGradient(x - 18, 0, x + 18, 0);
  ceramic.addColorStop(0, "#584a48");
  ceramic.addColorStop(0.45, "#ba8660");
  ceramic.addColorStop(1, "#514044");
  ctx.fillStyle = ceramic;
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - 20);
  ctx.quadraticCurveTo(x - 21, baseY - 5, x - 15, baseY);
  ctx.lineTo(x + 15, baseY);
  ctx.quadraticCurveTo(x + 21, baseY - 5, x + 16, baseY - 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#dfbf7d";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#393439";
  ctx.beginPath();
  ctx.ellipse(x, baseY - 20, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = tripped ? "#c64c3b" : temperature >= HIGH_TEMPERATURE ? "#d28a43" : heated ? "#f3c46d" : "#947b58";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(42, 33, 33, 0.86)";
  ctx.beginPath();
  ctx.ellipse(x, baseY - 8, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (heated && intensity > 0) {
    const flameHeight = 5 + intensity * 0.11 + Math.sin(time * 9 + x) * 2;
    const flameColor = temperature >= DANGER_TEMPERATURE
      ? ["rgba(255, 219, 134, 0.98)", "rgba(207, 49, 37, 0.16)"]
      : temperature >= HIGH_TEMPERATURE
        ? ["rgba(255, 231, 147, 0.98)", "rgba(224, 114, 42, 0.13)"]
        : ["rgba(255, 239, 169, 0.98)", "rgba(219, 87, 43, 0.12)"];
    const flame = ctx.createLinearGradient(0, baseY - flameHeight, 0, baseY - 4);
    flame.addColorStop(0, flameColor[0]);
    flame.addColorStop(1, flameColor[1]);
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(x - 5, baseY - 6);
    ctx.quadraticCurveTo(x - 7, baseY - flameHeight, x, baseY - flameHeight - 2);
    ctx.quadraticCurveTo(x + 7, baseY - flameHeight, x + 5, baseY - 6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = heated ? "#c97a4c" : "#6f5650";
  ctx.beginPath();
  ctx.roundRect(x - 12, baseY - 4, 24, 5, 2);
  ctx.fill();
  for (let offset = -6; offset <= 6; offset += 6) {
    ctx.save();
    ctx.translate(x + offset, baseY - 1.5);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = offset === 0 ? "#ddbd74" : "#59718d";
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }

  const meterWidth = Math.max(0, Math.min(30, ((temperature - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 30));
  const meterColor = tripped || temperature >= DANGER_TEMPERATURE
    ? "#bb4938"
    : temperature >= HIGH_TEMPERATURE
      ? "#d1813e"
      : "#73a17b";
  ctx.fillStyle = tripped ? "rgba(82, 34, 33, 0.96)" : "rgba(32, 37, 45, 0.92)";
  ctx.beginPath();
  ctx.roundRect(x - 20, baseY - 45, 40, 18, 3);
  ctx.fill();
  ctx.strokeStyle = tripped ? "#de7860" : "rgba(232, 205, 150, 0.7)";
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = tripped ? "#ffd3b8" : "#f1e5c8";
  ctx.font = "bold 7px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`${Math.round(temperature)}°C`, x, baseY - 37);
  ctx.fillStyle = "rgba(231, 222, 193, 0.24)";
  ctx.fillRect(x - 15, baseY - 33, 30, 3);
  ctx.fillStyle = meterColor;
  ctx.fillRect(x - 15, baseY - 33, meterWidth, 3);
  ctx.restore();
}

function drawNetworkHardware(ctx, time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = "#4a3933";
  ctx.beginPath();
  ctx.arc(570, 365, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = apparatus.valveOpen ? "#d8b66f" : "#b65b47";
  ctx.beginPath();
  ctx.arc(570, 365, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e5c67e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (apparatus.valveOpen) {
    ctx.moveTo(562, 358);
    ctx.lineTo(578, 358);
  } else {
    ctx.moveTo(570, 357);
    ctx.lineTo(570, 341);
  }
  ctx.stroke();
  ctx.fillStyle = "#e5c67e";
  ctx.beginPath();
  ctx.arc(apparatus.valveOpen ? 578 : 570, apparatus.valveOpen ? 358 : 341, 2, 0, Math.PI * 2);
  ctx.fill();

  if (!apparatus.collectorOpen) {
    ctx.fillStyle = "#8f5b42";
    ctx.beginPath();
    ctx.roundRect(608, 325, 14, 8, 2);
    ctx.fill();
    ctx.strokeStyle = "#e3c27b";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (isCondensing() && areActiveHeatersInSafeRange()) {
    const dropY = 335 + (Math.sin(time * 5) + 1) * 3;
    ctx.fillStyle = isPureRecipe() ? "rgba(137, 244, 205, 0.9)" : "rgba(246, 183, 109, 0.92)";
    ctx.shadowColor = isPureRecipe() ? "#80edc4" : "#eaa25c";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.ellipse(615, dropY, 2, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCondensationEffects(ctx, time) {
  if (isNetworkFlowing()) {
    const liquidReady = isCondensing() && areActiveHeatersInSafeRange();
    const pure = isPureRecipe();
    const liquidColor = pure ? "rgba(151, 250, 211, 0.96)" : "rgba(255, 194, 112, 0.94)";
    ctx.save();
    ctx.shadowColor = pure ? "#8df0c8" : "#f0a15a";
    ctx.shadowBlur = 8;

    if (liquidReady) {
      [[390, apparatus.leftHeat], [540, apparatus.rightHeat]].forEach(([sourceX, active], sourceIndex) => {
        if (!active) {
          return;
        }

        for (let index = 0; index < 2; index += 1) {
          const progress = (time * 0.42 + index * 0.48 + sourceIndex * 0.22) % 1;
          const x = sourceX < 478
            ? sourceX + progress * 37
            : sourceX - progress * 13;
          ctx.fillStyle = liquidColor;
          ctx.beginPath();
          ctx.ellipse(x, 365, 2.2, 1.7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    for (let index = 0; index < 3; index += 1) {
      const progress = (time * 0.3 + index / 3) % 1;
      if (liquidReady) {
        if (progress < 0.3) {
          const segment = progress / 0.3;
          const x = 500 + segment * 66;
          const y = 254 - Math.sin(segment * Math.PI) * 13;
          ctx.fillStyle = "rgba(255, 222, 158, 0.95)";
          ctx.beginPath();
          ctx.arc(x, y, 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (progress < 0.76) {
          const segment = (progress - 0.3) / 0.46;
          ctx.fillStyle = liquidColor;
          ctx.beginPath();
          ctx.ellipse(568 + Math.sin(segment * Math.PI * 3) * 2, 268 + segment * 39, 2, 3, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const segment = (progress - 0.76) / 0.24;
          ctx.fillStyle = liquidColor;
          ctx.beginPath();
          ctx.ellipse(570 + segment * 42, 332, 2.2, 1.7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (!apparatus.condenserOn || isHeaterOverTemperature()) {
        const rise = progress * 23;
        ctx.globalAlpha = 0.75 - progress * 0.6;
        ctx.fillStyle = "rgba(255, 220, 159, 0.9)";
        ctx.beginPath();
        ctx.arc(568 + Math.sin(time * 2 + index) * 3, 263 - rise, 2.5 - progress, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }

  if (apparatus.feedbackTime <= 0) {
    return;
  }

  const alpha = Math.min(1, apparatus.feedbackTime / 1.1);
  const color = apparatus.lastBatchPure ? "125, 239, 190" : "239, 146, 94";
  ctx.save();
  ctx.globalAlpha = alpha;
  const glow = ctx.createRadialGradient(615, 352, 3, 615, 352, 44);
  glow.addColorStop(0, `rgba(${color}, 0.38)`);
  glow.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = glow;
  ctx.fillRect(565, 302, 100, 100);
  ctx.strokeStyle = `rgba(${color}, 0.92)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(615, 352, 23 + (1 - alpha) * 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = apparatus.lastBatchPure ? "#d4f8df" : "#ffd3aa";
  ctx.font = "bold 9px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(apparatus.lastBatchPure ? `+${PURE_ELIXIR_REWARD} PURE ELIXIR` : "IMPURE BATCH", 615, 307);
  ctx.restore();
}

function drawSentries(ctx, time) {
  ctx.save();
  ctx.strokeStyle = "rgba(227, 204, 157, 0.18)";
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  ctx.moveTo(165, 498);
  ctx.lineTo(475, 498);
  ctx.moveTo(485, 498);
  ctx.lineTo(795, 498);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  sentries.forEach((sentry, index) => {
    const stride = sentry.mode === "patrol" || sentry.mode === "investigating"
      ? Math.sin(time * 7 + index) * 2.5
      : 0;
    const alert = sentry.mode !== "patrol";
    const x = sentry.x;
    const y = sentry.y;
    const direction = sentry.direction;

    ctx.save();
    if (alert) {
      ctx.fillStyle = "rgba(207, 82, 55, 0.12)";
      ctx.beginPath();
      ctx.ellipse(x, y - 22, 28, 37, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(17, 18, 24, 0.45)";
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 13, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#302a30";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 9);
    ctx.lineTo(x - 5 - stride, y - 1);
    ctx.moveTo(x + 4, y - 9);
    ctx.lineTo(x + 5 + stride, y - 1);
    ctx.stroke();

    const cloak = ctx.createLinearGradient(x - 10, 0, x + 10, 0);
    cloak.addColorStop(0, alert ? "#713d3c" : "#394656");
    cloak.addColorStop(0.5, alert ? "#a05243" : "#5d6871");
    cloak.addColorStop(1, alert ? "#623a3a" : "#343b4a");
    ctx.fillStyle = cloak;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 31);
    ctx.quadraticCurveTo(x, y - 34, x + 6, y - 31);
    ctx.lineTo(x + 10, y - 7);
    ctx.quadraticCurveTo(x, y - 4, x - 10, y - 7);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = alert ? "#e8bd76" : "#c1a36a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 29);
    ctx.lineTo(x, y - 8);
    ctx.stroke();
    ctx.fillStyle = "#d7ad83";
    ctx.beginPath();
    ctx.arc(x, y - 38, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = alert ? "#9a563e" : "#74563f";
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 39);
    ctx.lineTo(x - 5, y - 47);
    ctx.lineTo(x + 5, y - 47);
    ctx.lineTo(x + 7, y - 39);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d6b779";
    ctx.fillRect(x - 8, y - 40, 16, 2);

    const spearX = x + direction * 13;
    ctx.strokeStyle = "#6e5038";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(spearX, y - 4);
    ctx.lineTo(spearX + direction * 2, y - 51);
    ctx.stroke();
    ctx.fillStyle = "#dbbf7c";
    ctx.beginPath();
    ctx.moveTo(spearX + direction * 2, y - 57);
    ctx.lineTo(spearX - 1, y - 50);
    ctx.lineTo(spearX + 4, y - 50);
    ctx.closePath();
    ctx.fill();

    if (alert) {
      ctx.fillStyle = sentry.mode === "alert" ? "#b74739" : "#bf8440";
      ctx.beginPath();
      ctx.arc(x, y - 58, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff0d0";
      ctx.font = "bold 8px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("!", x, y - 55);
    }
    ctx.restore();
  });
}

function drawPlayer(ctx, character, time) {
  const strideRate = character.quietWalking ? 8 : 13;
  const strideAmount = character.quietWalking ? 1.5 : 4;
  const stride = character.walking ? Math.sin(time * strideRate) * strideAmount : 0;
  const bob = character.walking ? Math.abs(Math.sin(time * strideRate)) * (character.quietWalking ? 0.5 : 1.5) : 0;
  const x = character.x;
  const y = character.y - bob;
  const direction = character.facing;

  ctx.save();
  ctx.fillStyle = "rgba(15, 17, 22, 0.44)";
  ctx.beginPath();
  ctx.ellipse(x, character.y + 1, 15, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = "round";
  ctx.strokeStyle = "#312a31";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 12);
  ctx.lineTo(x - 6 - stride, y - 2);
  ctx.moveTo(x + 5, y - 12);
  ctx.lineTo(x + 6 + stride, y - 2);
  ctx.stroke();
  ctx.strokeStyle = "#c09a61";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 7 - stride, y - 2);
  ctx.lineTo(x - 3 - stride, y - 2);
  ctx.moveTo(x + 3 + stride, y - 2);
  ctx.lineTo(x + 7 + stride, y - 2);
  ctx.stroke();

  const robe = ctx.createLinearGradient(x - 12, 0, x + 12, 0);
  robe.addColorStop(0, "#34405d");
  robe.addColorStop(0.5, "#596180");
  robe.addColorStop(1, "#34344a");
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 32);
  ctx.quadraticCurveTo(x, y - 36, x + 8, y - 32);
  ctx.lineTo(x + 12, y - 7);
  ctx.quadraticCurveTo(x, y - 3, x - 12, y - 7);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#c5a369";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 29);
  ctx.lineTo(x, y - 7);
  ctx.moveTo(x - 9, y - 8);
  ctx.quadraticCurveTo(x, y - 5, x + 9, y - 8);
  ctx.stroke();

  ctx.strokeStyle = "#d7b887";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 7 * direction, y - 28);
  ctx.lineTo(x - 12 * direction, y - 18);
  ctx.moveTo(x + 7 * direction, y - 28);
  ctx.lineTo(x + 12 * direction, y - 18);
  ctx.stroke();

  ctx.fillStyle = "#e0b995";
  ctx.beginPath();
  ctx.arc(x, y - 40, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#362c30";
  ctx.beginPath();
  ctx.arc(x, y - 43, 7, Math.PI, Math.PI * 2);
  ctx.lineTo(x + 6, y - 39);
  ctx.quadraticCurveTo(x, y - 41, x - 6, y - 39);
  ctx.closePath();
  ctx.fill();

  const orbX = x + direction * 13;
  const orbY = y - 18;
  const flowing = isNetworkFlowing();
  ctx.fillStyle = flowing ? "rgba(132, 255, 214, 0.9)" : "rgba(232, 197, 124, 0.88)";
  ctx.shadowColor = flowing ? "#79e9c6" : "#e8c57c";
  ctx.shadowBlur = flowing ? 12 : 6;
  ctx.beginPath();
  ctx.arc(orbX, orbY, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWorkbench(ctx) {
  ctx.fillStyle = "rgba(20, 21, 31, 0.45)";
  ctx.beginPath();
  ctx.ellipse(480, 426, 490, 75, 0, 0, Math.PI * 2);
  ctx.fill();

  const apron = ctx.createLinearGradient(0, 386, 0, height);
  apron.addColorStop(0, "#75523d");
  apron.addColorStop(0.14, "#563e35");
  apron.addColorStop(1, "#302a30");
  ctx.fillStyle = apron;
  ctx.beginPath();
  ctx.moveTo(0, 382);
  ctx.lineTo(960, 368);
  ctx.lineTo(960, 454);
  ctx.lineTo(0, 460);
  ctx.closePath();
  ctx.fill();

  const top = ctx.createLinearGradient(0, 350, 0, 410);
  top.addColorStop(0, "#c39a60");
  top.addColorStop(0.2, "#896344");
  top.addColorStop(1, "#573e32");
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(0, 356);
  ctx.lineTo(960, 348);
  ctx.lineTo(960, 391);
  ctx.lineTo(0, 402);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(238, 202, 133, 0.68)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 359);
  ctx.lineTo(960, 351);
  ctx.stroke();

  ctx.strokeStyle = "rgba(34, 27, 26, 0.3)";
  ctx.lineWidth = 1;
  [371, 380, 390].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(240, y - 7, 645, y + 8, 960, y - 9);
    ctx.stroke();
  });

  drawMosaicBand(ctx, 20, 422, 920, 13, true);
  ctx.fillStyle = "rgba(221, 185, 118, 0.58)";
  ctx.fillRect(0, 410, width, 2);

  const leg = ctx.createLinearGradient(82, 0, 120, 0);
  leg.addColorStop(0, "#342c2d");
  leg.addColorStop(0.45, "#76543b");
  leg.addColorStop(1, "#302a30");
  ctx.fillStyle = leg;
  ctx.fillRect(84, 449, 34, 91);
  ctx.fillRect(842, 449, 34, 91);
  ctx.fillStyle = "#a17a4e";
  ctx.fillRect(80, 529, 42, 6);
  ctx.fillRect(838, 529, 42, 6);
  ctx.strokeStyle = "rgba(233, 194, 124, 0.42)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(88, 455);
  ctx.lineTo(88, 523);
  ctx.moveTo(846, 455);
  ctx.lineTo(846, 523);
  ctx.stroke();
}

function drawAlembic(ctx, x, baseY, time) {
  const glowStrength = 0.18 + Math.sin(time * 2.2) * 0.035;
  const aura = ctx.createRadialGradient(x, baseY - 91, 4, x, baseY - 91, 172);
  aura.addColorStop(0, `rgba(247, 183, 89, ${glowStrength})`);
  aura.addColorStop(1, "rgba(247, 183, 89, 0)");
  ctx.fillStyle = aura;
  ctx.fillRect(x - 175, baseY - 255, 350, 330);

  drawAlembicStand(ctx, x, baseY);
  drawRoundFlask(ctx, x, baseY, 1.08, "#d99643", time);
  drawCopperHelmet(ctx, x, baseY - 119);
  drawCondenser(ctx, x + 22, baseY - 129, time);
  const pendingPureElixir = apparatus.batchPure ? apparatus.collectionProgress / 100 : 0;
  const storedElixir = Math.min(
    0.82,
    (apparatus.pureCollected + pendingPureElixir) * STORAGE_FLASK_VIAL_AMOUNT
  );
  const outputColor = storedElixir > 0 ? "#65bd8b" : "#d39547";
  drawSmallBottle(
    ctx,
    x + 122,
    baseY - 1,
    30,
    51,
    outputColor,
    storedElixir
  );
  drawBurner(ctx, x, baseY - 2, time, apparatus.leftHeat || apparatus.rightHeat);
}

function drawAlembicStand(ctx, x, baseY) {
  ctx.fillStyle = "#342b2c";
  ctx.fillRect(x - 58, baseY - 7, 116, 9);
  const brass = ctx.createLinearGradient(x - 60, 0, x + 60, 0);
  brass.addColorStop(0, "#755735");
  brass.addColorStop(0.5, "#e0c276");
  brass.addColorStop(1, "#745536");
  ctx.fillStyle = brass;
  ctx.fillRect(x - 63, baseY - 2, 126, 5);

  ctx.strokeStyle = "#c5a45f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 42, baseY - 3);
  ctx.lineTo(x - 22, baseY - 36);
  ctx.moveTo(x + 42, baseY - 3);
  ctx.lineTo(x + 22, baseY - 36);
  ctx.stroke();

  ctx.strokeStyle = "#dfc176";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, baseY - 40, 49, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#48382d";
  ctx.fillRect(x - 49, baseY - 40, 98, 3);

  ctx.strokeStyle = "rgba(240, 211, 143, 0.62)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY - 17);
  ctx.lineTo(x - 30, baseY - 17);
  ctx.moveTo(x + 30, baseY - 17);
  ctx.lineTo(x + 52, baseY - 17);
  ctx.stroke();
}

function drawRoundFlask(ctx, x, baseY, scale, liquidColor, time) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  ctx.beginPath();
  ctx.moveTo(-9, -112);
  ctx.lineTo(-9, -68);
  ctx.bezierCurveTo(-41, -53, -53, -33, -47, -17);
  ctx.bezierCurveTo(-41, 2, -18, 7, 0, 7);
  ctx.bezierCurveTo(18, 7, 41, 2, 47, -17);
  ctx.bezierCurveTo(53, -33, 41, -53, 9, -68);
  ctx.lineTo(9, -112);
  ctx.closePath();

  const glass = ctx.createLinearGradient(-48, 0, 48, 0);
  glass.addColorStop(0, "rgba(150, 205, 191, 0.26)");
  glass.addColorStop(0.2, "rgba(225, 242, 220, 0.76)");
  glass.addColorStop(0.48, "rgba(160, 201, 193, 0.3)");
  glass.addColorStop(0.8, "rgba(239, 242, 210, 0.66)");
  glass.addColorStop(1, "rgba(123, 179, 175, 0.3)");
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = "rgba(247, 233, 195, 0.9)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.save();
  ctx.clip();
  const liquidTop = -24 + Math.sin(time * 2.4) * 2;
  const liquid = ctx.createLinearGradient(0, liquidTop, 0, 8);
  liquid.addColorStop(0, "rgba(249, 199, 98, 0.72)");
  liquid.addColorStop(1, liquidColor);
  ctx.fillStyle = liquid;
  ctx.beginPath();
  ctx.moveTo(-52, liquidTop);
  ctx.quadraticCurveTo(0, liquidTop - 4, 52, liquidTop);
  ctx.lineTo(52, 10);
  ctx.lineTo(-52, 10);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 3; i += 1) {
    const bubbleY = -5 - ((time * 20 + i * 21) % 45);
    const bubbleX = Math.sin(time * 1.8 + i * 2) * (8 + i * 6);
    ctx.beginPath();
    ctx.arc(bubbleX, bubbleY, 1.8 + (i % 2), 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 236, 174, 0.84)";
    ctx.fill();
  }
  ctx.restore();

  ctx.fillStyle = "rgba(255, 255, 224, 0.72)";
  ctx.fillRect(-5, -110, 2, 36);
  ctx.fillStyle = "#d4b36e";
  ctx.fillRect(-12, -115, 24, 5);
  ctx.fillStyle = "rgba(255, 236, 181, 0.72)";
  ctx.fillRect(-9, -114, 18, 1);
  ctx.restore();
}

function drawCopperHelmet(ctx, x, y) {
  const copper = ctx.createLinearGradient(x - 30, y, x + 30, y);
  copper.addColorStop(0, "#70453a");
  copper.addColorStop(0.3, "#c08750");
  copper.addColorStop(0.52, "#e1ba71");
  copper.addColorStop(1, "#70453a");

  ctx.beginPath();
  ctx.moveTo(x - 27, y + 12);
  ctx.quadraticCurveTo(x - 27, y - 12, x, y - 24);
  ctx.quadraticCurveTo(x + 27, y - 12, x + 27, y + 12);
  ctx.closePath();
  ctx.fillStyle = copper;
  ctx.fill();
  ctx.strokeStyle = "#f0d28e";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#68463b";
  ctx.fillRect(x - 30, y + 10, 60, 7);
  ctx.fillStyle = "#eccb7e";
  ctx.fillRect(x - 31, y + 9, 62, 3);
  ctx.beginPath();
  ctx.arc(x, y - 7, 3, 0, Math.PI * 2);
  ctx.fillStyle = "#f5dd9d";
  ctx.fill();
}

function drawCondenser(ctx, x, y, time) {
  const chilled = apparatus.condenserOn;
  const pipe = ctx.createLinearGradient(x, y, x + 105, y);
  pipe.addColorStop(0, chilled ? "#527b78" : "#84543c");
  pipe.addColorStop(0.46, chilled ? "#a8ddd0" : "#e0ba72");
  pipe.addColorStop(0.7, chilled ? "#6da6a0" : "#a16a45");
  pipe.addColorStop(1, chilled ? "#c5f0d9" : "#eccd88");
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "rgba(40, 31, 31, 0.72)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + 30, y - 17, x + 55, y - 14, x + 68, y + 2);
  ctx.lineTo(x + 68, y + 65);
  ctx.stroke();

  ctx.strokeStyle = pipe;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + 30, y - 17, x + 55, y - 14, x + 68, y + 2);
  ctx.lineTo(x + 68, y + 65);
  ctx.stroke();

  ctx.strokeStyle = "rgba(235, 204, 129, 0.82)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 1, y - 2);
  ctx.bezierCurveTo(x + 30, y - 19, x + 53, y - 15, x + 66, y + 2);
  ctx.stroke();

  ctx.strokeStyle = chilled ? "#8ad9d0" : "#bd8853";
  ctx.shadowColor = chilled ? "#8be7da" : "transparent";
  ctx.shadowBlur = chilled ? 10 : 0;
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const coilY = y + 14 + i * 9;
    ctx.beginPath();
    ctx.ellipse(x + 68, coilY, 9 + Math.sin(time * 2 + i) * 0.4, 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  ctx.fillStyle = chilled ? "#a6e4d8" : "#e3c27b";
  ctx.fillRect(x + 59, y + 62, 18, 4);
}

function drawBurner(ctx, x, y, time, heated) {
  ctx.fillStyle = "#55403a";
  ctx.beginPath();
  ctx.ellipse(x, y, 31, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#bd8953";
  ctx.fillRect(x - 23, y - 12, 46, 10);
  ctx.fillStyle = "#e3c077";
  ctx.fillRect(x - 25, y - 13, 50, 3);

  if (heated) {
    const flameHeight = 12 + Math.sin(time * 8) * 2;
    const flame = ctx.createLinearGradient(0, y - flameHeight, 0, y);
    flame.addColorStop(0, "rgba(255, 236, 153, 0.88)");
    flame.addColorStop(1, "rgba(227, 99, 46, 0.05)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 11);
    ctx.quadraticCurveTo(x - 13, y - flameHeight, x, y - flameHeight - 4);
    ctx.quadraticCurveTo(x + 12, y - flameHeight, x + 7, y - 11);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSideEquipment(ctx, time) {
  drawRoundFlask(ctx, 304, 359, 0.58, "#769c73", time + 1.4);
  drawSmallBottle(ctx, 370, 356, 21, 38, "#b94f46");
  drawMortar(ctx, 145, 365);
  drawBooks(ctx, 756, 358);
  drawCandle(ctx, 875, 356, time);
}

function drawMortar(ctx, x, y) {
  ctx.fillStyle = "#66606a";
  ctx.beginPath();
  ctx.moveTo(x - 27, y - 25);
  ctx.quadraticCurveTo(x - 32, y + 2, x - 17, y + 6);
  ctx.lineTo(x + 17, y + 6);
  ctx.quadraticCurveTo(x + 32, y + 2, x + 27, y - 25);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#d2bd8c";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#887e75";
  ctx.beginPath();
  ctx.ellipse(x, y - 23, 27, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#313242";
  ctx.beginPath();
  ctx.ellipse(x, y - 23, 19, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(x + 9, y - 51);
  ctx.rotate(0.38);
  ctx.fillStyle = "#d4bb80";
  ctx.beginPath();
  ctx.roundRect(-4, -4, 8, 42, 4);
  ctx.fill();
  ctx.restore();
}

function drawBooks(ctx, x, y) {
  const books = [
    { x: 0, y: -18, width: 61, color: "#873f3d", angle: -0.05 },
    { x: 8, y: -34, width: 55, color: "#345276", angle: 0.04 },
    { x: 1, y: -49, width: 65, color: "#8d6948", angle: -0.02 }
  ];

  books.forEach((book) => {
    ctx.save();
    ctx.translate(x + book.x, y + book.y);
    ctx.rotate(book.angle);
    ctx.fillStyle = "#302b32";
    ctx.fillRect(-book.width / 2 + 2, 3, book.width, 12);
    ctx.fillStyle = book.color;
    ctx.fillRect(-book.width / 2, -8, book.width, 12);
    ctx.strokeStyle = "#d4b675";
    ctx.lineWidth = 1;
    ctx.strokeRect(-book.width / 2 + 3, -6, book.width - 6, 8);
    ctx.fillStyle = "#d8c18b";
    ctx.fillRect(-book.width / 2 + 7, -5, 2, 7);
    ctx.restore();
  });
}

function drawCandle(ctx, x, baseY, time) {
  ctx.fillStyle = "#c7b282";
  ctx.fillRect(x - 7, baseY - 44, 14, 44);
  ctx.fillStyle = "rgba(255, 238, 194, 0.75)";
  ctx.fillRect(x - 4, baseY - 41, 2, 32);
  ctx.fillStyle = "#8b6848";
  ctx.fillRect(x - 13, baseY - 3, 26, 6);
  ctx.beginPath();
  ctx.ellipse(x, baseY - 3, 16, 4, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#d1b16c";
  ctx.fill();

  const flame = 7 + Math.sin(time * 7 + 2) * 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 4, baseY - 44);
  ctx.quadraticCurveTo(x - 7, baseY - 44 - flame, x, baseY - 47 - flame);
  ctx.quadraticCurveTo(x + 7, baseY - 44 - flame, x + 4, baseY - 44);
  ctx.closePath();
  ctx.fillStyle = "#f2bd69";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, baseY - 44 - flame / 2, 2, 0, Math.PI * 2);
  ctx.fillStyle = "#fff0b2";
  ctx.fill();
}

function drawAmbientMotes(ctx, time) {
  motes.forEach(([baseX, baseY, radius, phase]) => {
    const x = baseX + Math.sin(time * 0.35 + phase) * 7;
    const y = baseY + Math.cos(time * 0.5 + phase) * 8;
    const alpha = 0.32 + (Math.sin(time * 2 + phase) + 1) * 0.22;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 221, 148, ${alpha})`;
    ctx.shadowColor = "rgba(255, 197, 108, 0.85)";
    ctx.shadowBlur = 10;
    ctx.fill();
  });
  ctx.shadowBlur = 0;
}

function drawVignette(ctx) {
  const shade = ctx.createRadialGradient(480, 254, 130, 480, 254, 620);
  shade.addColorStop(0, "rgba(15, 19, 33, 0)");
  shade.addColorStop(0.72, "rgba(15, 19, 33, 0.08)");
  shade.addColorStop(1, "rgba(10, 13, 25, 0.58)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
}

drawWorkshop();

const titleScreen = document.querySelector("#title-screen");
const gameScreen = document.querySelector("#game-screen");
const startButton = document.querySelector("#start-game");
const returnButton = document.querySelector("#return-to-title");
const homeLink = document.querySelector("#home-link");
const gameTitle = document.querySelector("#game-title");
const selectedLevelName = document.querySelector("#selected-level-name");
const appStatus = document.querySelector("#app-status");
const chapterNumber = document.querySelector("#chapter-number");
const fieldStudyNumber = document.querySelector("#field-study-number");
const sceneLocationName = document.querySelector("#scene-location-name");
const objectiveTitle = document.querySelector("#objective-title");
const objectiveCopy = document.querySelector("#objective-copy");
const levelDialog = document.querySelector("#level-dialog");
const levelAnnouncement = document.querySelector("#level-announcement");
const confirmLevelButton = document.querySelector("#confirm-level");
const networkStatus = document.querySelector("#network-status");
const systemStatus = document.querySelector("#system-status");
const systemDetail = document.querySelector("#system-detail");
const systemFeedback = document.querySelector("#system-feedback");
const pureCount = document.querySelector("#pure-count");
const alchemyScore = document.querySelector("#alchemy-score");
const impureCount = document.querySelector("#impure-count");
const collectionProgressBar = document.querySelector("#collection-progress");
const collectionFill = document.querySelector("#collection-fill");
const sentryWatch = document.querySelector("#sentry-watch");
const noiseStatus = document.querySelector("#noise-status");
const noiseMeter = document.querySelector("#noise-meter");
const noiseFill = document.querySelector("#noise-fill");
const sentryWarning = document.querySelector("#sentry-warning");
const plasterTimer = document.querySelector("#plaster-timer");
const plasterStatus = document.querySelector("#plaster-status");
const plasterMeter = document.querySelector("#plaster-meter");
const plasterFill = document.querySelector("#plaster-fill");
const plasterNote = document.querySelector("#plaster-note");
const resetPlasterButton = document.querySelector("#reset-plaster");
const level1Guide = document.querySelector("#level1-guide");
const level1Hint = document.querySelector("#level1-hint");
const level1Completion = document.querySelector("#level1-completion");
const level1Status = document.querySelector("#level1-status");
const level1ElixirCount = document.querySelector("#level1-elixir-count");
const level1Score = document.querySelector("#level1-score");
const continueLevel2Button = document.querySelector("#continue-level2");
const level2Guide = document.querySelector("#level2-guide");
const level2LaneLeft = document.querySelector("#level2-lane-left");
const level2LaneLeftStatus = document.querySelector("#level2-lane-left-status");
const level2ProgressLeft = document.querySelector("#level2-progress-left");
const level2LaneRight = document.querySelector("#level2-lane-right");
const level2LaneRightStatus = document.querySelector("#level2-lane-right-status");
const level2ProgressRight = document.querySelector("#level2-progress-right");
const level2ElixirProgress = document.querySelector("#level2-elixir-progress");
const level2Hint = document.querySelector("#level2-hint");
const level2Completion = document.querySelector("#level2-completion");
const level2FinalElixirs = document.querySelector("#level2-final-elixirs");
const level2FinalScore = document.querySelector("#level2-final-score");
const continueLevel3Button = document.querySelector("#continue-level3");
const level3Guide = document.querySelector("#level3-guide");
const level3Chambers = [
  { el: document.querySelector("#level3-chamber-1"), status: document.querySelector("#level3-chamber-1-status"), bar: document.querySelector("#level3-progress-1") },
  { el: document.querySelector("#level3-chamber-2"), status: document.querySelector("#level3-chamber-2-status"), bar: document.querySelector("#level3-progress-2") },
  { el: document.querySelector("#level3-chamber-3"), status: document.querySelector("#level3-chamber-3-status"), bar: document.querySelector("#level3-progress-3") }
];
const level3ElixirProgress = document.querySelector("#level3-elixir-progress");
const level3Hint = document.querySelector("#level3-hint");
const level3Completion = document.querySelector("#level3-completion");
const level3FinalElixirs = document.querySelector("#level3-final-elixirs");
const level3FinalScore = document.querySelector("#level3-final-score");
const restartCampaignButton = document.querySelector("#restart-campaign");
const hudLevel = document.querySelector("#hud-level");
const hudScore = document.querySelector("#hud-score");
const hudTimer = document.querySelector("#hud-timer");
const hudTempLeftVal = document.querySelector("#hud-temp-left-val");
const hudTempLeftFill = document.querySelector("#hud-temp-left-fill");
const hudTempRightVal = document.querySelector("#hud-temp-right-val");
const hudTempRightFill = document.querySelector("#hud-temp-right-fill");
const hudPurityVal = document.querySelector("#hud-purity-val");
const hudPurityFill = document.querySelector("#hud-purity-fill");
const hudPauseBtn = document.querySelector("#hud-pause-btn");
const hudRestartBtn = document.querySelector("#hud-restart-btn");
const outcomeOverlay = document.querySelector("#outcome-overlay");
const outcomeKicker = document.querySelector("#outcome-kicker");
const outcomeTitle = document.querySelector("#outcome-title");
const outcomeReason = document.querySelector("#outcome-reason");
const outcomeElixirs = document.querySelector("#outcome-elixirs");
const outcomeScore = document.querySelector("#outcome-score");
const outcomeTime = document.querySelector("#outcome-time");
const outcomeRetryBtn = document.querySelector("#outcome-retry");
const outcomeNextBtn = document.querySelector("#outcome-next");
let isGamePaused = false;
let activeOutcome = null;
const level1StepItems = [...document.querySelectorAll("#level1-steps [data-step]")];
const leftHeatControl = document.querySelector("#left-heat-control");
const leftTemperatureMeter = document.querySelector("#left-temperature-meter");
const leftTemperatureFill = document.querySelector("#left-temperature-fill");
const leftTemperatureReading = document.querySelector("#left-temperature-reading");
const leftTemperatureState = document.querySelector("#left-temperature-state");
const leftHeatIntensityInput = document.querySelector("#left-heat-intensity");
const leftIntensityReading = document.querySelector("#left-intensity-reading");
const rightHeatControl = document.querySelector("#right-heat-control");
const rightTemperatureMeter = document.querySelector("#right-temperature-meter");
const rightTemperatureFill = document.querySelector("#right-temperature-fill");
const rightTemperatureReading = document.querySelector("#right-temperature-reading");
const rightTemperatureState = document.querySelector("#right-temperature-state");
const rightHeatIntensityInput = document.querySelector("#right-heat-intensity");
const rightIntensityReading = document.querySelector("#right-intensity-reading");
const apparatusControlButtons = [...document.querySelectorAll("[data-apparatus-control]")];
const levelButtons = [...document.querySelectorAll("[data-level]")];
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const movementKeys = new Set(["w", "a", "s", "d", "arrowup", "arrowleft", "arrowdown", "arrowright"]);
const keysDown = new Set();

if (
  !(titleScreen instanceof HTMLElement) ||
  !(gameScreen instanceof HTMLElement) ||
  !(startButton instanceof HTMLButtonElement) ||
  !(returnButton instanceof HTMLButtonElement) ||
  !(homeLink instanceof HTMLAnchorElement) ||
  !(gameTitle instanceof HTMLHeadingElement) ||
  !(selectedLevelName instanceof HTMLElement) ||
  !(appStatus instanceof HTMLElement) ||
  !(chapterNumber instanceof HTMLElement) ||
  !(fieldStudyNumber instanceof HTMLElement) ||
  !(sceneLocationName instanceof HTMLElement) ||
  !(objectiveTitle instanceof HTMLElement) ||
  !(objectiveCopy instanceof HTMLElement) ||
  !(levelDialog instanceof HTMLDialogElement) ||
  !(levelAnnouncement instanceof HTMLElement) ||
  !(confirmLevelButton instanceof HTMLButtonElement) ||
  !(networkStatus instanceof HTMLElement) ||
  !(systemStatus instanceof HTMLElement) ||
  !(systemDetail instanceof HTMLElement) ||
  !(systemFeedback instanceof HTMLElement) ||
  !(pureCount instanceof HTMLElement) ||
  !(alchemyScore instanceof HTMLElement) ||
  !(impureCount instanceof HTMLElement) ||
  !(collectionProgressBar instanceof HTMLElement) ||
  !(collectionFill instanceof HTMLElement) ||
  !(sentryWatch instanceof HTMLElement) ||
  !(noiseStatus instanceof HTMLElement) ||
  !(noiseMeter instanceof HTMLElement) ||
  !(noiseFill instanceof HTMLElement) ||
  !(sentryWarning instanceof HTMLElement) ||
  !(plasterTimer instanceof HTMLElement) ||
  !(plasterStatus instanceof HTMLElement) ||
  !(plasterMeter instanceof HTMLElement) ||
  !(plasterFill instanceof HTMLElement) ||
  !(plasterNote instanceof HTMLElement) ||
  !(resetPlasterButton instanceof HTMLButtonElement) ||
  !(level1Guide instanceof HTMLElement) ||
  !(level1Hint instanceof HTMLElement) ||
  !(level1Completion instanceof HTMLElement) ||
  !(level1Status instanceof HTMLElement) ||
  !(level1ElixirCount instanceof HTMLElement) ||
  !(level1Score instanceof HTMLElement) ||
  !(continueLevel2Button instanceof HTMLButtonElement) ||
  !(level2Guide instanceof HTMLElement) ||
  !(level2LaneLeft instanceof HTMLElement) ||
  !(level2LaneLeftStatus instanceof HTMLElement) ||
  !(level2ProgressLeft instanceof HTMLElement) ||
  !(level2LaneRight instanceof HTMLElement) ||
  !(level2LaneRightStatus instanceof HTMLElement) ||
  !(level2ProgressRight instanceof HTMLElement) ||
  !(level2ElixirProgress instanceof HTMLElement) ||
  !(level2Hint instanceof HTMLElement) ||
  !(level2Completion instanceof HTMLElement) ||
  !(level2FinalElixirs instanceof HTMLElement) ||
  !(level2FinalScore instanceof HTMLElement) ||
  !(continueLevel3Button instanceof HTMLButtonElement) ||
  !(level3Guide instanceof HTMLElement) ||
  level3Chambers.some((c) => !(c.el instanceof HTMLElement) || !(c.status instanceof HTMLElement) || !(c.bar instanceof HTMLElement)) ||
  !(level3ElixirProgress instanceof HTMLElement) ||
  !(level3Hint instanceof HTMLElement) ||
  !(level3Completion instanceof HTMLElement) ||
  !(level3FinalElixirs instanceof HTMLElement) ||
  !(level3FinalScore instanceof HTMLElement) ||
  !(restartCampaignButton instanceof HTMLButtonElement) ||
  !(hudLevel instanceof HTMLElement) ||
  !(hudScore instanceof HTMLElement) ||
  !(hudTimer instanceof HTMLElement) ||
  !(hudTempLeftVal instanceof HTMLElement) ||
  !(hudTempLeftFill instanceof HTMLElement) ||
  !(hudTempRightVal instanceof HTMLElement) ||
  !(hudTempRightFill instanceof HTMLElement) ||
  !(hudPurityVal instanceof HTMLElement) ||
  !(hudPurityFill instanceof HTMLElement) ||
  !(hudPauseBtn instanceof HTMLButtonElement) ||
  !(hudRestartBtn instanceof HTMLButtonElement) ||
  !(outcomeOverlay instanceof HTMLElement) ||
  !(outcomeKicker instanceof HTMLElement) ||
  !(outcomeTitle instanceof HTMLElement) ||
  !(outcomeReason instanceof HTMLElement) ||
  !(outcomeElixirs instanceof HTMLElement) ||
  !(outcomeScore instanceof HTMLElement) ||
  !(outcomeTime instanceof HTMLElement) ||
  !(outcomeRetryBtn instanceof HTMLButtonElement) ||
  !(outcomeNextBtn instanceof HTMLButtonElement) ||
  !(leftHeatControl instanceof HTMLElement) ||
  !(leftTemperatureMeter instanceof HTMLElement) ||
  !(leftTemperatureFill instanceof HTMLElement) ||
  !(leftTemperatureReading instanceof HTMLElement) ||
  !(leftTemperatureState instanceof HTMLElement) ||
  !(leftHeatIntensityInput instanceof HTMLInputElement) ||
  !(leftIntensityReading instanceof HTMLOutputElement) ||
  !(rightHeatControl instanceof HTMLElement) ||
  !(rightTemperatureMeter instanceof HTMLElement) ||
  !(rightTemperatureFill instanceof HTMLElement) ||
  !(rightTemperatureReading instanceof HTMLElement) ||
  !(rightTemperatureState instanceof HTMLElement) ||
  !(rightHeatIntensityInput instanceof HTMLInputElement) ||
  !(rightIntensityReading instanceof HTMLOutputElement) ||
  apparatusControlButtons.length !== 6 ||
  levelButtons.length === 0
) {
  throw new Error("The game menu could not be initialized.");
}

const levels = {
  atelier: {
    number: "I",
    study: "01",
    name: "The Old Workshop",
    location: "THE OLD WORKSHOP",
    title: "The Alchemist's Atelier",
    objective: "A first spark",
    description: "Explore the atelier. A forgotten formula waits to be found."
  },
  observatory: {
    number: "II",
    study: "02",
    name: "The Celestial Dome",
    location: "THE CELESTIAL DOME",
    title: "The Celestial Dome",
    objective: "Reading the heavens",
    description: "Look to the painted stars and search for the astronomer's lost chart."
  },
  garden: {
    number: "III",
    study: "03",
    name: "The Forgotten Garden",
    location: "THE FORGOTTEN GARDEN",
    title: "The Forgotten Garden",
    objective: "Seeds of a secret",
    description: "Follow the overgrown paths and find what has taken root beneath the arches."
  }
};

let selectedLevelId = "atelier";
let pendingLevelId = selectedLevelId;
let sceneAnimationFrame = 0;
let lastFrameAt = 0;
let lastCollectionReadout = "";

function updateCollectionDisplay() {
  const progress = Math.floor(apparatus.collectionProgress);
  const pureLabel = `${apparatus.pureCollected} ${apparatus.pureCollected === 1 ? "VIAL" : "VIALS"}`;
  const scoreLabel = apparatus.score.toLocaleString("en-US");
  const readout = `${pureLabel} · ${scoreLabel} · ${apparatus.impureCollected} · ${progress}% · ${apparatus.batchPure}`;

  if (readout !== lastCollectionReadout) {
    pureCount.textContent = pureLabel;
    alchemyScore.textContent = scoreLabel;
    impureCount.textContent = String(apparatus.impureCollected);
    collectionFill.style.width = `${progress}%`;
    collectionProgressBar.setAttribute("aria-valuenow", String(progress));
    collectionProgressBar.setAttribute("aria-valuetext", `${progress}% full; ${pureLabel.toLowerCase()} collected`);
    collectionProgressBar.classList.toggle("is-pure", progress > 0 && apparatus.batchPure);
    collectionProgressBar.classList.toggle("is-impure", progress > 0 && !apparatus.batchPure);
    lastCollectionReadout = readout;
  }
}

function updateTemperatureDisplay() {
  const chambers = [
    {
      active: apparatus.leftHeat,
      control: leftHeatControl,
      fill: leftTemperatureFill,
      intensity: apparatus.leftIntensity,
      intensityInput: leftHeatIntensityInput,
      intensityReading: leftIntensityReading,
      meter: leftTemperatureMeter,
      reading: leftTemperatureReading,
      temperature: apparatus.leftTemperature,
      tripped: apparatus.leftTripped,
      state: leftTemperatureState
    },
    {
      active: apparatus.rightHeat,
      control: rightHeatControl,
      fill: rightTemperatureFill,
      intensity: apparatus.rightIntensity,
      intensityInput: rightHeatIntensityInput,
      intensityReading: rightIntensityReading,
      meter: rightTemperatureMeter,
      reading: rightTemperatureReading,
      temperature: apparatus.rightTemperature,
      tripped: apparatus.rightTripped,
      state: rightTemperatureState
    }
  ];
  let statusChanged = false;

  chambers.forEach((chamber) => {
    const temperature = Math.round(chamber.temperature);
    let statusKey;
    let statusLabel;
    let accessibleStatus;

    if (chamber.tripped) {
      statusKey = "tripped";
      statusLabel = "TRIPPED · COOL BELOW 82°C";
      accessibleStatus = "safety cutout, cool below 82 degrees Celsius before restarting";
    } else if (chamber.temperature >= DANGER_TEMPERATURE) {
      statusKey = "danger";
      statusLabel = "OVERHEATING · LOWER HEAT";
      accessibleStatus = "overheating, lower heating intensity";
    } else if (chamber.temperature >= HIGH_TEMPERATURE) {
      statusKey = "warning";
      statusLabel = "HIGH HEAT · REDUCE";
      accessibleStatus = "high heat, reduce intensity";
    } else if (chamber.temperature >= SAFE_TEMPERATURE_MIN) {
      statusKey = "safe";
      statusLabel = "SAFE · 60–82°C";
      accessibleStatus = "safe operating temperature";
    } else if (chamber.active && chamber.intensity > 0) {
      statusKey = "warming";
      statusLabel = "WARMING TO 60°C";
      accessibleStatus = "warming to safe operating temperature";
    } else if (chamber.temperature > AMBIENT_TEMPERATURE + 2) {
      statusKey = "cooling";
      statusLabel = "COOLING";
      accessibleStatus = "cooling";
    } else {
      statusKey = "cool";
      statusLabel = "COOL · READY";
      accessibleStatus = "cool and ready";
    }

    if (chamber.control.dataset.temperatureState !== statusKey) {
      chamber.control.dataset.temperatureState = statusKey;
      statusChanged = true;
    }
    chamber.reading.textContent = `${temperature}°C`;
    chamber.state.textContent = statusLabel;
    chamber.intensityReading.textContent = `${chamber.intensity}%`;
    chamber.intensityInput.setAttribute("aria-valuetext", `${chamber.intensity}% intensity`);
    chamber.meter.setAttribute("aria-valuenow", String(temperature));
    chamber.meter.setAttribute("aria-valuetext", `${temperature} degrees Celsius; ${accessibleStatus}`);
    chamber.fill.style.width = `${Math.max(0, Math.min(100, ((chamber.temperature - AMBIENT_TEMPERATURE) / (MAX_TEMPERATURE - AMBIENT_TEMPERATURE)) * 100))}%`;
  });

  return statusChanged;
}

function updateSystemStatus() {
  const heatOn = apparatus.leftHeat || apparatus.rightHeat;
  const heating = (apparatus.leftHeat && apparatus.leftIntensity > 0) ||
    (apparatus.rightHeat && apparatus.rightIntensity > 0);
  const activeTemperatures = [
    apparatus.leftHeat ? apparatus.leftTemperature : null,
    apparatus.rightHeat ? apparatus.rightTemperature : null
  ].filter((temperature) => temperature !== null);
  const hottestTemperature = activeTemperatures.length > 0 ? Math.max(...activeTemperatures) : AMBIENT_TEMPERATURE;
  const safetyCutout = apparatus.leftTripped || apparatus.rightTripped;
  let status;
  let detail;

  if (safetyCutout) {
    status = "SAFETY CUTOUT";
    detail = "A heating flask shut down. Lower its intensity and let it cool below 82°C.";
  } else if (!apparatus.powered) {
    status = heatOn ? "HEATERS ON" : "STANDBY";
    detail = heatOn
      ? "The hearths are lit, but network power is off."
      : "Power the network to begin the distillation.";
  } else if (!apparatus.valveOpen) {
    status = "VALVE CLOSED";
    detail = heatOn ? "Heat is building behind the closed valve." : "Open the pipe valve to connect the network.";
  } else if (!apparatus.collectorOpen) {
    status = "FLASK SEALED";
    detail = "The collection flask is sealed; open it to receive the distillate.";
  } else if (!heatOn) {
    status = "PRIMED";
    detail = "The pipes are ready. Light either heating chamber to begin.";
  } else if (hottestTemperature >= DANGER_TEMPERATURE) {
    status = "OVERHEATING";
    detail = "Lower heating intensity now. Collection pauses until each active flask cools.";
  } else if (hottestTemperature >= HIGH_TEMPERATURE) {
    status = "HIGH TEMPERATURE";
    detail = "Reduce heating intensity; the ideal operating range is 60–82°C.";
  } else if (!areActiveHeatersInSafeRange()) {
    status = heating ? "WARMING UP" : "TOO COOL";
    detail = heating
      ? "The active flask must reach 60°C before distillation can flow."
      : "Raise heating intensity to bring the active flask into the safe range.";
  } else if (apparatus.collectionProgress > 0 && !apparatus.batchPure) {
    status = "IMPURE BATCH";
    detail = "This batch has been contaminated. Finish collection before starting a pure run.";
  } else if (!apparatus.condenserOn) {
    status = "VAPOR ESCAPING";
    detail = "The vapor is venting. Engage condenser cooling to collect the distillate.";
  } else if (apparatus.leftHeat && apparatus.rightHeat) {
    status = "IMPURE DISTILLATE";
    detail = "Both chambers are active. Use exactly one for a pure elixir.";
  } else {
    status = "PURE CONDENSATION";
    detail = "One chamber is heating; cooled vapor is flowing into the collection flask.";
  }

  systemStatus.textContent = status;
  systemDetail.textContent = detail;
  systemStatus.classList.toggle("is-flowing", isNetworkFlowing());
  systemStatus.classList.toggle(
    "is-warning",
    (!apparatus.powered && heatOn) ||
      (apparatus.powered && (!apparatus.valveOpen || !apparatus.collectorOpen)) ||
      (apparatus.powered && heatOn && (!apparatus.condenserOn || (apparatus.leftHeat && apparatus.rightHeat))) ||
      (apparatus.collectionProgress > 0 && !apparatus.batchPure) ||
      safetyCutout ||
      (heatOn && hottestTemperature >= HIGH_TEMPERATURE)
  );
  networkStatus.textContent = status;
  networkStatus.classList.toggle("is-active", isNetworkFlowing());

  apparatusControlButtons.forEach((button) => {
    const component = button.dataset.apparatusControl;
    let enabled;

    switch (component) {
      case "power":
        enabled = apparatus.powered;
        break;
      case "heat-left":
        enabled = apparatus.leftHeat;
        break;
      case "heat-right":
        enabled = apparatus.rightHeat;
        break;
      case "valve":
        enabled = apparatus.valveOpen;
        break;
      case "condenser":
        enabled = apparatus.condenserOn;
        break;
      case "collector":
        enabled = apparatus.collectorOpen;
        break;
      default:
        throw new Error(`Unknown alembic component control: ${component}`);
    }

    button.setAttribute("aria-pressed", String(enabled));
    const stateLabel = button.querySelector("strong");
    if (!(stateLabel instanceof HTMLElement)) {
      throw new Error("An alembic component control is missing its state label.");
    }
    stateLabel.textContent = component === "valve"
      ? (enabled ? "OPEN" : "CLOSED")
      : component === "collector"
        ? (enabled ? "OPEN" : "SEALED")
        : (enabled ? "ON" : "OFF");
  });

  updateCollectionDisplay();
  updateTemperatureDisplay();
}

function updateTemperatures(deltaTime) {
  const heatedChambers = [
    { active: apparatus.leftHeat, side: "left" },
    { active: apparatus.rightHeat, side: "right" }
  ];
  let safetyCutoutActivated = false;

  heatedChambers.forEach(({ active, side }) => {
    const intensity = apparatus[`${side}Intensity`];
    const temperatureKey = `${side}Temperature`;
    const trippedKey = `${side}Tripped`;
    const temperature = apparatus[temperatureKey];
    const targetTemperature = active
      ? AMBIENT_TEMPERATURE + intensity * 0.9
      : AMBIENT_TEMPERATURE;
    const response = active ? 0.28 : 0.16;
    apparatus[temperatureKey] = Math.max(
      AMBIENT_TEMPERATURE,
      Math.min(MAX_TEMPERATURE, temperature + (targetTemperature - temperature) * deltaTime * response)
    );

    if (active && apparatus[temperatureKey] >= SAFETY_CUTOFF_TEMPERATURE) {
      apparatus[`${side}Heat`] = false;
      apparatus[trippedKey] = true;
      safetyCutoutActivated = true;
    } else if (!apparatus[`${side}Heat`] && apparatus[trippedKey] && apparatus[temperatureKey] <= SAFE_TEMPERATURE_MAX) {
      apparatus[trippedKey] = false;
    }
  });

  const temperatureStatusChanged = updateTemperatureDisplay();
  if (safetyCutoutActivated || temperatureStatusChanged) {
    updateSystemStatus();
  }
}

function updateApparatus(deltaTime) {
  apparatus.feedbackTime = Math.max(0, apparatus.feedbackTime - deltaTime);

  if (
    apparatus.collectionProgress > 0 &&
    (!isPureConfiguration() || isHeaterOverTemperature())
  ) {
    apparatus.batchPure = false;
  }

  if (!isCondensing() || !areActiveHeatersInSafeRange()) {
    updateCollectionDisplay();
    return;
  }

  if (!isPureRecipe()) {
    apparatus.batchPure = false;
  }

  apparatus.collectionProgress += deltaTime * 12;
  if (apparatus.collectionProgress >= 100) {
    apparatus.collectionProgress -= 100;
    apparatus.lastBatchPure = apparatus.batchPure && isPureRecipe();
    apparatus.feedbackTime = 3.2;
    if (apparatus.lastBatchPure) {
      apparatus.pureCollected += 1;
      apparatus.score += PURE_ELIXIR_REWARD;
      systemFeedback.textContent = `Pure elixir stored. +${PURE_ELIXIR_REWARD} points for holding the safe temperature.`;
      systemFeedback.classList.add("is-success");
    } else {
      apparatus.impureCollected += 1;
      systemFeedback.textContent = "Impure batch collected. Reset the blend and use one heating chamber.";
      systemFeedback.classList.remove("is-success");
    }
    apparatus.batchPure = true;
    updateSystemStatus();
    return;
  }

  updateCollectionDisplay();
}

function toggleApparatusComponent(component) {
  player.target = null;
  player.pendingInteraction = false;
  player.walking = false;
  player.quietWalking = false;

  switch (component) {
    case "power":
      apparatus.powered = !apparatus.powered;
      break;
    case "heat-left":
      if (apparatus.leftTripped) {
        systemFeedback.textContent = "Safety lockout: lower the left intensity and let the flask cool below 82°C before restarting.";
        systemFeedback.classList.remove("is-success");
        return;
      }
      apparatus.leftHeat = !apparatus.leftHeat;
      break;
    case "heat-right":
      if (apparatus.rightTripped) {
        systemFeedback.textContent = "Safety lockout: lower the right intensity and let the flask cool below 82°C before restarting.";
        systemFeedback.classList.remove("is-success");
        return;
      }
      apparatus.rightHeat = !apparatus.rightHeat;
      break;
    case "valve":
      apparatus.valveOpen = !apparatus.valveOpen;
      break;
    case "condenser":
      apparatus.condenserOn = !apparatus.condenserOn;
      break;
    case "collector":
      apparatus.collectorOpen = !apparatus.collectorOpen;
      break;
    default:
      throw new Error(`Unknown alembic component control: ${component}`);
  }

  if (
    apparatus.collectionProgress > 0 &&
    (!isPureConfiguration() || isHeaterOverTemperature())
  ) {
    apparatus.batchPure = false;
  }
  emitNoise(14);
  updateSystemStatus();
}

function cancelPendingInteraction() {
  if (!player.pendingInteraction) {
    return;
  }

  player.pendingInteraction = false;
  updateSystemStatus();
}

function canPlayerOccupy(x, y) {
  const left = x - 9;
  const right = x + 9;
  const top = y - 46;

  if (left < 18 || right > width - 18 || y < 500 || y > 527) {
    return false;
  }

  return !tableLegs.some((leg) =>
    left < leg.right && right > leg.left && top < leg.bottom && y > leg.top
  );
}

function movePlayer(dx, dy) {
  let moved = false;
  let blocked = false;

  if (dx !== 0) {
    const nextX = player.x + dx;
    if (canPlayerOccupy(nextX, player.y)) {
      player.x = nextX;
      moved = true;
    } else {
      blocked = true;
    }
  }

  if (dy !== 0) {
    const nextY = player.y + dy;
    if (canPlayerOccupy(player.x, nextY)) {
      player.y = nextY;
      moved = true;
    } else {
      blocked = true;
    }
  }

  return { moved, blocked };
}

function emitNoise(amount) {
  stealth.noise = Math.min(100, stealth.noise + amount);
}

function updateSentries(deltaTime) {
  sentries.forEach((sentry) => {
    const distance = Math.hypot(player.x - sentry.x, player.y - sentry.y);
    const heardNoise = stealth.noise >= 55 && distance <= 95 + stealth.noise;

    if (heardNoise) {
      if (sentry.mode === "patrol") {
        sentry.mode = "investigating";
      }
      sentry.alertTimer = 3.5;
    } else if (sentry.mode !== "patrol") {
      sentry.alertTimer = Math.max(0, sentry.alertTimer - deltaTime);
    }

    if (sentry.mode === "patrol") {
      sentry.x += sentry.direction * sentry.speed * deltaTime;
      if (sentry.x <= sentry.minX || sentry.x >= sentry.maxX) {
        sentry.x = Math.max(sentry.minX, Math.min(sentry.maxX, sentry.x));
        sentry.direction *= -1;
      }
      return;
    }

    if (!heardNoise && sentry.alertTimer <= 0 && stealth.noise < 28) {
      sentry.mode = "patrol";
      return;
    }

    sentry.direction = player.x >= sentry.x ? 1 : -1;
    if (distance <= 34) {
      sentry.mode = "alert";
    } else {
      sentry.mode = "investigating";
      sentry.x += sentry.direction * 52 * deltaTime;
    }
  });
}

function updateStealth(deltaTime) {
  const noiseChange = player.walking
    ? (player.quietWalking ? 5 : 42) * deltaTime
    : -32 * deltaTime;
  stealth.noise = Math.max(0, Math.min(100, stealth.noise + noiseChange));
  updateSentries(deltaTime);

  const spotted = sentries.some((sentry) => sentry.mode === "alert");
  const investigating = sentries.some((sentry) => sentry.mode !== "patrol");
  let noiseState;
  let status;
  let warning;

  if (spotted) {
    noiseState = "spotted";
    status = "SPOTTED";
    warning = "Sentry alert! Stay quiet and create distance while the patrol settles.";
  } else if (investigating) {
    noiseState = "investigating";
    status = "INVESTIGATING";
    warning = "A sentry is investigating your noise. Stop moving or hold SHIFT to slip away.";
  } else if (stealth.noise >= 55) {
    noiseState = "loud";
    status = "TOO LOUD";
    warning = "Too much noise! Sentries can hear you—pause or hold SHIFT to quiet your steps.";
  } else if (stealth.noise >= 25) {
    noiseState = "audible";
    status = "AUDIBLE";
    warning = "Your footsteps carry. Hold SHIFT or pause to lower the noise.";
  } else {
    noiseState = "quiet";
    status = "QUIET";
    warning = "Quiet steps. Hold SHIFT to move softly past the sentries.";
  }

  if (sentryWatch.dataset.noiseState !== noiseState) {
    sentryWatch.dataset.noiseState = noiseState;
  }
  if (noiseStatus.textContent !== status) {
    noiseStatus.textContent = status;
  }
  if (sentryWarning.textContent !== warning) {
    sentryWarning.textContent = warning;
  }
  noiseMeter.setAttribute("aria-valuenow", String(Math.round(stealth.noise)));
  noiseMeter.setAttribute("aria-valuetext", `${Math.round(stealth.noise)} out of 100; ${status.toLowerCase()}`);
  noiseFill.style.width = `${stealth.noise}%`;
}

function interactWithAlembic() {
  const distance = Math.hypot(player.x - 478, player.y - 426);

  if (distance <= 195) {
    player.pendingInteraction = false;
    player.target = null;
    toggleApparatusComponent("power");
    return;
  }

  player.pendingInteraction = true;
  player.target = { x: 478, y: 504 };
  systemDetail.textContent = "Apprentice approaching the network power control.";
}

function setPlayerTarget(x, y) {
  cancelPendingInteraction();
  player.target = {
    x: Math.max(130, Math.min(830, x)),
    y: Math.max(500, Math.min(527, y))
  };
}

function updatePlayer(deltaTime) {
  const horizontal =
    Number(keysDown.has("d") || keysDown.has("arrowright")) -
    Number(keysDown.has("a") || keysDown.has("arrowleft"));
  const vertical =
    Number(keysDown.has("s") || keysDown.has("arrowdown")) -
    Number(keysDown.has("w") || keysDown.has("arrowup"));

  if (horizontal !== 0 || vertical !== 0) {
    cancelPendingInteraction();
    player.target = null;
    const quietMode = keysDown.has("shift");
    const magnitude = Math.hypot(horizontal, vertical);
    const moveSpeed = quietMode ? player.speed * 0.4 : player.speed;
    const dx = (horizontal / magnitude) * moveSpeed * deltaTime;
    const dy = (vertical / magnitude) * moveSpeed * deltaTime;
    const movement = movePlayer(dx, dy);
    player.walking = movement.moved;
    player.quietWalking = movement.moved && quietMode;
    if (horizontal !== 0) {
      player.facing = Math.sign(horizontal);
    }
    return;
  }

  if (!player.target) {
    player.walking = false;
    player.quietWalking = false;
    return;
  }

  const dx = player.target.x - player.x;
  const dy = player.target.y - player.y;
  const distance = Math.hypot(dx, dy);

  if (distance <= 2) {
    player.target = null;
    player.walking = false;
    player.quietWalking = false;
    if (player.pendingInteraction) {
      player.pendingInteraction = false;
      toggleApparatusComponent("power");
    }
    return;
  }

  const quietMode = keysDown.has("shift");
  const moveSpeed = quietMode ? player.speed * 0.4 : player.speed;
  const step = Math.min(moveSpeed * deltaTime, distance);
  const movement = movePlayer((dx / distance) * step, (dy / distance) * step);
  player.walking = movement.moved;
  player.quietWalking = movement.moved && quietMode;
  if (Math.abs(dx) > 0.5) {
    player.facing = Math.sign(dx);
  }

  if (movement.blocked && !movement.moved) {
    player.target = null;
    player.pendingInteraction = false;
    systemDetail.textContent = "The workbench blocks that path.";
  }
}

function getApparatusComponentAt(x, y) {
  if (x >= 538 && x <= 582 && y >= 236 && y <= 327) {
    return "condenser";
  }
  if (x >= 557 && x <= 584 && y >= 347 && y <= 382) {
    return "valve";
  }
  if (x >= 588 && x <= 627 && y >= 320 && y <= 388) {
    return "collector";
  }
  if (x >= 366 && x <= 414 && y >= 362 && y <= 416) {
    return "heat-left";
  }
  if (x >= 516 && x <= 560 && y >= 362 && y <= 416) {
    return "heat-right";
  }
  return null;
}

canvas.addEventListener("click", (event) => {
  if (gameScreen.hidden || [...document.querySelectorAll("dialog")].some((dialog) => dialog.open)) {
    return;
  }

  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * width;
  const y = ((event.clientY - bounds.top) / bounds.height) * height;
  const component = getApparatusComponentAt(x, y);

  if (component) {
    toggleApparatusComponent(component);
    return;
  }

  if (x >= 425 && x <= 530 && y >= 250 && y <= 342) {
    interactWithAlembic();
    return;
  }

  setPlayerTarget(x, y);
});

canvas.addEventListener("pointermove", (event) => {
  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * width;
  const y = ((event.clientY - bounds.top) / bounds.height) * height;
  canvas.style.cursor = getApparatusComponentAt(x, y) ? "pointer" : "";
});

apparatusControlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    toggleApparatusComponent(button.dataset.apparatusControl);
  });
});
leftHeatIntensityInput.addEventListener("input", () => {
  apparatus.leftIntensity = leftHeatIntensityInput.valueAsNumber;
  updateSystemStatus();
});
rightHeatIntensityInput.addEventListener("input", () => {
  apparatus.rightIntensity = rightHeatIntensityInput.valueAsNumber;
  updateSystemStatus();
});
document.addEventListener("keydown", (event) => {
  if (gameScreen.hidden || [...document.querySelectorAll("dialog")].some((dialog) => dialog.open)) {
    return;
  }

  const key = event.key.toLowerCase();
  if (movementKeys.has(key)) {
    event.preventDefault();
    keysDown.add(key);
    return;
  }

  if (key === "shift") {
    keysDown.add(key);
    return;
  }

  if (key === "e" && !event.repeat) {
    event.preventDefault();
    interactWithAlembic();
  }
});

document.addEventListener("keyup", (event) => {
  keysDown.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  keysDown.clear();
  player.walking = false;
  player.quietWalking = false;
});

function applyLevel(levelId) {
  const level = levels[levelId];

  if (!level) {
    throw new Error(`Unknown game level: ${levelId}`);
  }

  selectedLevelId = levelId;
  hideOutcome();
  isGamePaused = false;
  hudPauseBtn.setAttribute("aria-pressed", "false");
  hudPauseBtn.textContent = "PAUSE";
  selectedLevelName.textContent = level.name;
  gameTitle.textContent = level.title;
  appStatus.textContent = `CHAPTER ${level.number}`;
  chapterNumber.textContent = level.number;
  fieldStudyNumber.textContent = level.study;
  sceneLocationName.textContent = level.location;
  objectiveTitle.textContent = level.objective;
  objectiveCopy.textContent = level.description;
  level1Guide.hidden = selectedLevelId !== "atelier";
  level2Guide.hidden = selectedLevelId !== "observatory";
  level3Guide.hidden = selectedLevelId !== "garden";
  if (selectedLevelId === "garden") {
    activePlasterDryTime = LEVEL3_PLASTER_DRY_TIME;
    sentries[0].minX = 140;
    sentries[0].maxX = 520;
    sentries[0].speed = 74;
    sentries[1].minX = 440;
    sentries[1].maxX = 820;
    sentries[1].speed = 70;
    level3State.baselineCollected = apparatus.pureCollected;
    resetPlaster();
  } else if (selectedLevelId === "observatory") {
    activePlasterDryTime = LEVEL2_PLASTER_DRY_TIME;
    sentries[0].minX = 155;
    sentries[0].maxX = 420;
    sentries[0].speed = 58;
    sentries[1].minX = 540;
    sentries[1].maxX = 810;
    sentries[1].speed = 54;
    level2State.leftDone = false;
    level2State.rightDone = false;
    level2State.baselineCollected = apparatus.pureCollected;
    resetPlaster();
  } else {
    activePlasterDryTime = PLASTER_DRY_TIME;
    sentries[0].minX = 165;
    sentries[0].maxX = 475;
    sentries[0].speed = 34;
    sentries[1].minX = 485;
    sentries[1].maxX = 795;
    sentries[1].speed = 32;
  }
}

function renderPendingLevel() {
  const level = levels[pendingLevelId];
  levelAnnouncement.textContent = `SELECTED: ${level.name.toUpperCase()}`;

  levelButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.level === pendingLevelId));
  });
}

function animateScene(timestamp) {
  if (gameScreen.hidden || document.hidden) {
    sceneAnimationFrame = 0;
    return;
  }

  if (timestamp - lastFrameAt >= 1000 / 30) {
    const deltaTime = lastFrameAt === 0 ? 1 / 30 : Math.min((timestamp - lastFrameAt) / 1000, 0.05);
    lastFrameAt = timestamp;
    if (!isGamePaused && !activeOutcome) {
      updatePlayer(deltaTime);
      updateStealth(deltaTime);
      updatePlaster(deltaTime);
      updateTemperatures(deltaTime);
      updateApparatus(deltaTime);
      updateLevel1Guide();
      updateLevel2Guide();
      updateLevel3Guide();
      checkLevelOutcome();
    }
    updateHud();
    drawWorkshop(motionPreference.matches ? 0 : timestamp / 1000);
  }

  sceneAnimationFrame = window.requestAnimationFrame(animateScene);
}

function startSceneAnimation() {
  window.cancelAnimationFrame(sceneAnimationFrame);
  sceneAnimationFrame = 0;
  lastFrameAt = 0;

  if (gameScreen.hidden || document.hidden) {
    drawWorkshop(0);
    return;
  }

  sceneAnimationFrame = window.requestAnimationFrame(animateScene);
}

function stopSceneAnimation() {
  window.cancelAnimationFrame(sceneAnimationFrame);
  sceneAnimationFrame = 0;
  keysDown.clear();
  player.target = null;
  cancelPendingInteraction();
  player.walking = false;
  player.quietWalking = false;
  drawWorkshop(0);
}

function openDialog(dialogId) {
  const dialog = document.getElementById(dialogId);

  if (!(dialog instanceof HTMLDialogElement)) {
    throw new Error(`The requested dialog could not be found: ${dialogId}`);
  }

  if (dialog.open) {
    return;
  }

  if (dialog === levelDialog) {
    pendingLevelId = selectedLevelId;
    renderPendingLevel();
  }

  dialog.showModal();
  dialog.querySelector("button")?.focus();
}

function showTitleScreen() {
  stopSceneAnimation();
  gameScreen.hidden = true;
  titleScreen.hidden = false;
  appStatus.textContent = `CHAPTER ${levels[selectedLevelId].number}`;
  startButton.focus();
  window.scrollTo(0, 0);
}

startButton.addEventListener("click", () => {
  titleScreen.hidden = true;
  gameScreen.hidden = false;
  appStatus.textContent = `CHAPTER ${levels[selectedLevelId].number}`;
  gameTitle.focus();
  startSceneAnimation();
});

returnButton.addEventListener("click", showTitleScreen);

homeLink.addEventListener("click", (event) => {
  event.preventDefault();
  showTitleScreen();
});

document.querySelectorAll("[data-open-dialog]").forEach((button) => {
  button.addEventListener("click", () => openDialog(button.dataset.openDialog));
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    const dialog = button.closest("dialog");

    if (!(dialog instanceof HTMLDialogElement)) {
      throw new Error("The dialog close control is not inside a dialog.");
    }

    dialog.close();
  });
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  const openDialog = [...document.querySelectorAll("dialog")].find((dialog) => dialog.open);

  if (openDialog) {
    event.preventDefault();
    openDialog.close();
  }
});

levelButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const levelId = button.dataset.level;

    if (!levelId || !levels[levelId]) {
      throw new Error(`Unknown game level: ${levelId}`);
    }

    pendingLevelId = levelId;
    renderPendingLevel();
  });
});

confirmLevelButton.addEventListener("click", () => {
  applyLevel(pendingLevelId);
  levelDialog.close();
});

levelDialog.addEventListener("close", () => {
  pendingLevelId = selectedLevelId;
  renderPendingLevel();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    window.cancelAnimationFrame(sceneAnimationFrame);
    sceneAnimationFrame = 0;
    keysDown.clear();
    player.walking = false;
  } else if (!gameScreen.hidden) {
    startSceneAnimation();
  }
});

motionPreference.addEventListener("change", startSceneAnimation);

applyLevel(selectedLevelId);
updateSystemStatus();
function formatPlasterTime(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(clamped / 60);
  const remainder = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function updatePlaster(deltaTime) {
  if (deltaTime > 0 && !plaster.expired) {
    plaster.remaining = Math.max(0, plaster.remaining - deltaTime);
    plaster.dryness = 1 - plaster.remaining / activePlasterDryTime;
    if (plaster.remaining <= 0) {
      plaster.expired = true;
      player.target = null;
      player.walking = false;
      player.quietWalking = false;
      cancelPendingInteraction();
    }
  }

  const percentRemaining = Math.max(0, Math.min(100, (plaster.remaining / activePlasterDryTime) * 100));
  const formattedTime = formatPlasterTime(plaster.remaining);
  let state;
  let label;
  let note;

  if (plaster.expired) {
    state = "set";
    label = "SET · 00:00";
    note = "Time ran out — the lime plaster has set. Reset plaster to try again.";
  } else if (percentRemaining <= 20) {
    state = "critical";
    label = `DRYING FAST · ${formattedTime}`;
    note = "Hurry! Cracks are forming in the lime plaster — finish your tasks now.";
  } else if (percentRemaining <= 45) {
    state = "firming";
    label = `FIRMING · ${formattedTime}`;
    note = "The scaffold plaster is firming up. Complete your elixir tasks soon.";
  } else if (percentRemaining <= 75) {
    state = "settling";
    label = `SETTLING · ${formattedTime}`;
    note = "The lime plaster is beginning to dry along the scaffold.";
  } else {
    state = "wet";
    label = `WET · ${formattedTime}`;
    note = "The lime plaster is fresh. Complete your elixir tasks before it sets.";
  }

  if (plasterTimer.dataset.plasterState !== state) {
    plasterTimer.dataset.plasterState = state;
  }
  if (plasterStatus.textContent !== label) {
    plasterStatus.textContent = label;
  }
  if (plasterNote.textContent !== note) {
    plasterNote.textContent = note;
  }
  plasterMeter.setAttribute("aria-valuenow", String(Math.round(percentRemaining)));
  plasterMeter.setAttribute("aria-valuetext", `${Math.round(percentRemaining)} percent safe time remaining`);
  plasterFill.style.width = `${percentRemaining}%`;
  resetPlasterButton.hidden = !plaster.expired;
}

function resetPlaster() {
  plaster.remaining = activePlasterDryTime;
  plaster.dryness = 0;
  plaster.expired = false;
  updatePlaster(0);
}

resetPlasterButton.addEventListener("click", resetPlaster);

function updateLevel1Guide() {
  if (selectedLevelId !== "atelier") {
    return;
  }

  const singleHeater = apparatus.leftHeat !== apparatus.rightHeat;
  const anyHeater = apparatus.leftHeat || apparatus.rightHeat;
  const inSafeRange = anyHeater && areActiveHeatersInSafeRange();
  const overheated = isHeaterOverTemperature() || apparatus.leftTripped || apparatus.rightTripped;
  const steps = {
    power: apparatus.powered,
    heater: apparatus.powered && singleHeater,
    condenser: apparatus.powered && apparatus.condenserOn,
    temp: apparatus.powered && singleHeater && inSafeRange && !overheated,
    collect: apparatus.pureCollected >= 1
  };

  let activeStep = null;
  let hint = "Level 1 Complete! You purified your first elixir safely.";

  if (steps.collect) {
    level1Guide.dataset.complete = "true";
  } else {
    level1Guide.dataset.complete = "false";
    if (!steps.power) {
      activeStep = "power";
      hint = "Hint: Press E or toggle Network Power to power the alembic.";
    } else if (overheated) {
      activeStep = "temp";
      hint = "Warning: Overheating! Lower heater intensity to stay within 60–82°C.";
    } else if (apparatus.leftHeat && apparatus.rightHeat) {
      activeStep = "heater";
      hint = "Hint: Turn off one heater — a pure elixir needs only a single heat source.";
    } else if (!steps.heater) {
      activeStep = "heater";
      hint = "Hint: Switch on either the Left or Right Heater.";
    } else if (!steps.condenser) {
      activeStep = "condenser";
      hint = "Hint: Turn on the Condenser to cool vapor into pure elixir drops.";
    } else if (!steps.temp) {
      activeStep = "temp";
      hint = "Hint: Adjust heater intensity to hold the temperature between 60°C and 82°C.";
    } else {
      activeStep = "collect";
      hint = "Hint: Great! Keep the heat steady while the collection flask fills.";
    }
  }

  level1StepItems.forEach((item) => {
    const key = item.dataset.step;
    item.classList.toggle("is-done", Boolean(key && steps[key]));
    item.classList.toggle("is-active", !steps.collect && key === activeStep);
  });

  if (level1Hint.textContent !== hint) {
    level1Hint.textContent = hint;
  }

  level1Completion.hidden = !steps.collect;
  if (steps.collect) {
    level1Status.textContent = "COMPLETE";
    level1ElixirCount.textContent = String(apparatus.pureCollected);
    level1Score.textContent = String(apparatus.score);
  }
}

continueLevel2Button.addEventListener("click", () => {
  applyLevel("observatory");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function updateLevel2Guide() {
  if (selectedLevelId !== "observatory") {
    return;
  }

  const isolatedInLevel2 = Math.max(0, apparatus.pureCollected - level2State.baselineCollected);
  const bothHeaters = apparatus.leftHeat && apparatus.rightHeat;

  if (isolatedInLevel2 >= 1 && apparatus.leftHeat && !apparatus.rightHeat) {
    level2State.leftDone = true;
  }
  if (isolatedInLevel2 >= 1 && apparatus.rightHeat && !apparatus.leftHeat) {
    level2State.rightDone = true;
  }
  if (isolatedInLevel2 >= 2) {
    level2State.leftDone = true;
    level2State.rightDone = true;
  }

  const leftActive = apparatus.powered && apparatus.leftHeat && !bothHeaters;
  const rightActive = apparatus.powered && apparatus.rightHeat && !bothHeaters;

  level2LaneLeft.dataset.state = level2State.leftDone ? "done" : leftActive ? "active" : "idle";
  level2LaneLeftStatus.textContent = level2State.leftDone ? "ISOLATED" : leftActive ? "PURIFYING" : "READY";
  level2LaneRight.dataset.state = level2State.rightDone ? "done" : rightActive ? "active" : "idle";
  level2LaneRightStatus.textContent = level2State.rightDone ? "ISOLATED" : rightActive ? "PURIFYING" : "READY";

  const leftProgress = level2State.leftDone
    ? 100
    : leftActive
      ? Math.round(Math.min(100, apparatus.collectionProgress * 100))
      : 0;
  const rightProgress = level2State.rightDone
    ? 100
    : rightActive
      ? Math.round(Math.min(100, apparatus.collectionProgress * 100))
      : 0;
  level2ProgressLeft.style.width = `${leftProgress}%`;
  level2ProgressRight.style.width = `${rightProgress}%`;

  const tightTempWarn =
    (leftActive && (apparatus.leftTemperature < 64 || apparatus.leftTemperature > 78)) ||
    (rightActive && (apparatus.rightTemperature < 64 || apparatus.rightTemperature > 78));

  const clampedCount = Math.min(2, isolatedInLevel2);
  level2ElixirProgress.textContent = `${clampedCount} / 2`;

  if (clampedCount >= 2) {
    level2Hint.textContent = "Excellent! Both alembic lanes purified before the plaster set.";
  } else if (bothHeaters) {
    level2Hint.textContent = "Warning: Both heaters are on! Turn one off to keep each lane pure.";
  } else if (plaster.expired) {
    level2Hint.textContent = "The lime plaster set before both lanes finished. Reset plaster to retry.";
  } else if (tightTempWarn) {
    level2Hint.textContent = "Temp challenge! Level 2 demands a tighter 64–78°C sweet spot.";
  } else if (clampedCount === 1) {
    level2Hint.textContent = "One lane complete! Switch to the opposite heater while staying quiet past sentries.";
  } else {
    level2Hint.textContent = "Tighter timing (02:00), 64–78°C sweet spot, and faster zoned sentries!";
  }

  level2Completion.hidden = clampedCount < 2;
  if (clampedCount >= 2) {
    level2FinalElixirs.textContent = String(clampedCount);
    level2FinalScore.textContent = String(apparatus.score);
  }
}

continueLevel3Button.addEventListener("click", () => {
  applyLevel("garden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function updateLevel3Guide() {
  if (selectedLevelId !== "garden") {
    return;
  }

  const collected = Math.min(3, Math.max(0, apparatus.pureCollected - level3State.baselineCollected));
  const singleHeater = apparatus.leftHeat !== apparatus.rightHeat;
  const activeTemp = apparatus.leftHeat ? apparatus.leftTemperature : apparatus.rightTemperature;
  const [targetMin, targetMax] = LEVEL3_CHAMBER_RANGES[Math.min(2, collected)];
  const strictTempWarn = apparatus.powered && singleHeater && (activeTemp < targetMin || activeTemp > targetMax);
  const activePercent = Math.round(Math.min(100, apparatus.collectionProgress * 100));

  level3Chambers.forEach((chamber, index) => {
    if (index < collected) {
      chamber.el.dataset.state = "done";
      chamber.status.textContent = "PURE";
      chamber.bar.style.width = "100%";
    } else if (index === collected && apparatus.powered && singleHeater) {
      chamber.el.dataset.state = "active";
      chamber.status.textContent = "PURIFYING";
      chamber.bar.style.width = `${activePercent}%`;
    } else {
      chamber.el.dataset.state = "idle";
      chamber.status.textContent = "READY";
      chamber.bar.style.width = "0%";
    }
  });

  level3ElixirProgress.textContent = `${collected} / 3`;

  if (collected >= 3) {
    level3Hint.textContent = "Mastery achieved! All three connected chambers purified in time.";
  } else if (plaster.expired) {
    level3Hint.textContent = "The plaster hardened before all 3 chambers finished. Reset plaster to retry.";
  } else if (apparatus.leftHeat && apparatus.rightHeat) {
    level3Hint.textContent = "Warning: Keep only one heater active to preserve chamber purity!";
  } else if (strictTempWarn) {
    level3Hint.textContent = `Chamber ${collected + 1} temp challenge! Hold ${targetMin}–${targetMax}°C.`;
  } else if (collected > 0) {
    level3Hint.textContent = `Chamber ${collected + 1}: target ${targetMin}–${targetMax}°C — stay quiet past sentries!`;
  } else {
    level3Hint.textContent = "Final challenge: 01:15 plaster, Chamber I target 64–72°C, and rapid cross-chamber sentries!";
  }

  level3Completion.hidden = collected < 3;
  if (collected >= 3) {
    level3FinalElixirs.textContent = String(collected);
    level3FinalScore.textContent = String(apparatus.score);
  }
}

restartCampaignButton.addEventListener("click", () => {
  applyLevel("atelier");
  resetPlaster();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function updateHud() {
  const level = levels[selectedLevelId];
  hudLevel.textContent = level ? level.number : "I";
  hudScore.textContent = String(apparatus.score);
  hudTimer.textContent = formatPlasterTime(plaster.remaining);

  const leftTemp = Math.round(apparatus.leftTemperature);
  const rightTemp = Math.round(apparatus.rightTemperature);
  hudTempLeftVal.textContent = `${leftTemp}°C`;
  hudTempRightVal.textContent = `${rightTemp}°C`;
  hudTempLeftFill.style.width = `${Math.min(100, Math.max(0, leftTemp))}%`;
  hudTempRightFill.style.width = `${Math.min(100, Math.max(0, rightTemp))}%`;

  const purityPercent = Math.round(Math.min(100, Math.max(0, apparatus.collectionProgress * 100)));
  hudPurityVal.textContent = `${purityPercent}%`;
  hudPurityFill.style.width = `${purityPercent}%`;
}

function togglePause() {
  isGamePaused = !isGamePaused;
  hudPauseBtn.setAttribute("aria-pressed", String(isGamePaused));
  hudPauseBtn.textContent = isGamePaused ? "RESUME" : "PAUSE";
  if (isGamePaused) {
    keysDown.clear();
    player.walking = false;
    player.quietWalking = false;
  }
}

function getLevelTargetAndCollected() {
  if (selectedLevelId === "garden") {
    return { target: 3, collected: Math.max(0, apparatus.pureCollected - level3State.baselineCollected) };
  }
  if (selectedLevelId === "observatory") {
    return { target: 2, collected: Math.max(0, apparatus.pureCollected - level2State.baselineCollected) };
  }
  return { target: 1, collected: apparatus.pureCollected };
}

function showOutcome(outcome, title, reason) {
  const { target, collected } = getLevelTargetAndCollected();
  activeOutcome = outcome;
  outcomeOverlay.dataset.outcome = outcome;
  outcomeKicker.textContent = outcome === "win" ? "LEVEL COMPLETE" : "LEVEL FAILED";
  outcomeTitle.textContent = title;
  outcomeReason.textContent = reason;
  outcomeElixirs.textContent = `${Math.min(target, collected)} / ${target}`;
  outcomeScore.textContent = String(apparatus.score);
  outcomeTime.textContent = formatPlasterTime(plaster.remaining);
  outcomeNextBtn.hidden = outcome !== "win";
  outcomeNextBtn.textContent = selectedLevelId === "garden" ? "PLAY AGAIN" : "NEXT LEVEL";
  outcomeOverlay.hidden = false;
}

function hideOutcome() {
  activeOutcome = null;
  outcomeOverlay.hidden = true;
}

function checkLevelOutcome() {
  if (activeOutcome || gameScreen.hidden) {
    return;
  }
  const { target, collected } = getLevelTargetAndCollected();
  if (collected >= target) {
    const levelLabel = selectedLevelId === "garden" ? "Master Victory!" : "Victory!";
    const msg =
      selectedLevelId === "garden"
        ? "All three alembic chambers have been purified in time."
        : `You purified all ${target} required elixir${target === 1 ? "" : "s"} safely.`;
    showOutcome("win", levelLabel, msg);
  } else if (plaster.expired) {
    showOutcome("lose", "Time Expired", "The lime plaster set before all elixirs were purified.");
  } else if (apparatus.leftTripped || apparatus.rightTripped) {
    showOutcome("lose", "Flask Overheated", "Safety cutoff triggered from excessive heat. Retry with lower intensity.");
  }
}

function restartCurrentLevel() {
  hideOutcome();
  isGamePaused = false;
  hudPauseBtn.setAttribute("aria-pressed", "false");
  hudPauseBtn.textContent = "PAUSE";
  player.x = 145;
  player.y = 507;
  player.target = null;
  player.walking = false;
  player.quietWalking = false;
  stealth.noise = 0;
  apparatus.collectionProgress = 0;
  apparatus.leftTemperature = AMBIENT_TEMPERATURE;
  apparatus.rightTemperature = AMBIENT_TEMPERATURE;
  apparatus.leftTripped = false;
  apparatus.rightTripped = false;
  applyLevel(selectedLevelId);
  resetPlaster();
  updateHud();
}

outcomeRetryBtn.addEventListener("click", restartCurrentLevel);
outcomeNextBtn.addEventListener("click", () => {
  hideOutcome();
  if (selectedLevelId === "atelier") {
    applyLevel("observatory");
  } else if (selectedLevelId === "observatory") {
    applyLevel("garden");
  } else {
    applyLevel("atelier");
  }
  resetPlaster();
  updateHud();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

hudPauseBtn.addEventListener("click", togglePause);
hudRestartBtn.addEventListener("click", restartCurrentLevel);
window.addEventListener("keydown", (event) => {
  if (gameScreen.hidden) {
    return;
  }
  const key = event.key.toLowerCase();
  if (key === "p") {
    togglePause();
  } else if (key === "r") {
    restartCurrentLevel();
  }
});

updateStealth(0);
updatePlaster(0);
updateLevel1Guide();
updateLevel2Guide();
updateLevel3Guide();
updateHud();
