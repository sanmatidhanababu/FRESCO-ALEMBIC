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

function drawWorkshop() {
  const ctx = context;

  ctx.clearRect(0, 0, width, height);

  const wall = ctx.createLinearGradient(0, 0, 0, height);
  wall.addColorStop(0, "#263b3d");
  wall.addColorStop(0.68, "#1d3032");
  wall.addColorStop(1, "#172529");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, width, height);

  const windowGlow = ctx.createRadialGradient(220, 105, 5, 220, 105, 300);
  windowGlow.addColorStop(0, "rgba(227, 179, 111, 0.24)");
  windowGlow.addColorStop(1, "rgba(227, 179, 111, 0)");
  ctx.fillStyle = windowGlow;
  ctx.fillRect(0, 0, width, height);

  drawWindow(ctx);
  drawShelves(ctx);
  drawFloatingLights(ctx);
  drawTable(ctx);
  drawFlask(ctx);
  drawCaption(ctx);
}

function drawWindow(ctx) {
  ctx.fillStyle = "#18272b";
  ctx.fillRect(91, 54, 264, 204);
  ctx.fillStyle = "#526260";
  ctx.fillRect(101, 64, 244, 184);

  const dusk = ctx.createLinearGradient(0, 64, 0, 248);
  dusk.addColorStop(0, "#70817b");
  dusk.addColorStop(0.58, "#c29a69");
  dusk.addColorStop(1, "#5d6862");
  ctx.fillStyle = dusk;
  ctx.fillRect(108, 71, 230, 170);

  ctx.fillStyle = "rgba(48, 67, 65, 0.76)";
  ctx.beginPath();
  ctx.moveTo(108, 205);
  ctx.lineTo(156, 152);
  ctx.lineTo(190, 190);
  ctx.lineTo(242, 130);
  ctx.lineTo(338, 208);
  ctx.lineTo(338, 241);
  ctx.lineTo(108, 241);
  ctx.fill();

  ctx.fillStyle = "#253638";
  ctx.fillRect(217, 64, 7, 184);
  ctx.fillRect(101, 151, 244, 7);
  ctx.fillRect(91, 248, 264, 10);
}

function drawShelves(ctx) {
  ctx.fillStyle = "rgba(16, 24, 26, 0.42)";
  ctx.fillRect(568, 97, 293, 13);
  ctx.fillRect(618, 195, 243, 12);
  ctx.fillRect(588, 110, 8, 86);
  ctx.fillRect(829, 110, 8, 85);

  drawJar(ctx, 606, 66, 34, 31, "#9a8060");
  drawJar(ctx, 658, 76, 24, 21, "#769085");
  drawJar(ctx, 708, 52, 31, 45, "#a97853");
  drawJar(ctx, 768, 70, 25, 27, "#6e8e88");
  drawJar(ctx, 802, 79, 18, 18, "#b39468");
  drawJar(ctx, 643, 165, 30, 29, "#a17a54");
  drawJar(ctx, 702, 153, 24, 41, "#67847a");
  drawJar(ctx, 752, 168, 35, 26, "#9a7659");
}

function drawJar(ctx, x, y, jarWidth, jarHeight, color) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
  ctx.fillRect(x + 3, y + jarHeight - 2, jarWidth, 5);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y + 5, jarWidth, jarHeight - 5, [3, 3, 5, 5]);
  ctx.fill();
  ctx.fillStyle = "rgba(236, 214, 167, 0.45)";
  ctx.fillRect(x + 4, y, jarWidth - 8, 7);
  ctx.fillStyle = "rgba(255, 232, 183, 0.22)";
  ctx.fillRect(x + 5, y + 11, 3, Math.max(6, jarHeight - 20));
}

function drawFloatingLights(ctx) {
  const motes = [
    [408, 103, 2.1],
    [489, 163, 1.4],
    [526, 72, 1.7],
    [431, 225, 1.5],
    [553, 250, 1.9],
    [389, 179, 1.1],
    [580, 130, 1.2]
  ];

  motes.forEach(([x, y, radius]) => {
    ctx.beginPath();
    ctx.fillStyle = "rgba(245, 204, 131, 0.67)";
    ctx.shadowColor = "rgba(245, 204, 131, 0.7)";
    ctx.shadowBlur = 12;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;
}

function drawTable(ctx) {
  ctx.fillStyle = "#302a25";
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.lineTo(width, 319);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  const tabletop = ctx.createLinearGradient(0, 326, 0, 540);
  tabletop.addColorStop(0, "#806447");
  tabletop.addColorStop(0.12, "#684f3b");
  tabletop.addColorStop(1, "#302b28");
  ctx.fillStyle = tabletop;
  ctx.fillRect(0, 337, width, 203);

  ctx.strokeStyle = "rgba(224, 181, 123, 0.15)";
  ctx.lineWidth = 2;
  [367, 401, 447, 493].forEach((y, index) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(230, y - 12 + index * 2, 605, y + 12, width, y - 15);
    ctx.stroke();
  });

  ctx.fillStyle = "rgba(14, 17, 18, 0.24)";
  ctx.fillRect(0, 337, width, 8);
}

function drawFlask(ctx) {
  const glow = ctx.createRadialGradient(477, 356, 5, 477, 356, 126);
  glow.addColorStop(0, "rgba(237, 174, 88, 0.3)");
  glow.addColorStop(1, "rgba(237, 174, 88, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(337, 218, 280, 276);

  ctx.fillStyle = "rgba(17, 20, 20, 0.43)";
  ctx.beginPath();
  ctx.ellipse(477, 452, 81, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(477, 0);
  ctx.fillStyle = "rgba(198, 222, 193, 0.75)";
  ctx.strokeStyle = "rgba(232, 222, 188, 0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, 269);
  ctx.lineTo(-16, 324);
  ctx.bezierCurveTo(-16, 340, -59, 359, -65, 390);
  ctx.bezierCurveTo(-72, 426, -50, 445, 0, 446);
  ctx.bezierCurveTo(50, 445, 72, 426, 65, 390);
  ctx.bezierCurveTo(59, 359, 16, 340, 16, 324);
  ctx.lineTo(20, 269);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.globalCompositeOperation = "source-atop";
  const liquid = ctx.createLinearGradient(0, 376, 0, 446);
  liquid.addColorStop(0, "rgba(231, 166, 73, 0.6)");
  liquid.addColorStop(1, "rgba(197, 113, 48, 0.87)");
  ctx.fillStyle = liquid;
  ctx.beginPath();
  ctx.moveTo(-70, 390);
  ctx.quadraticCurveTo(0, 379, 70, 390);
  ctx.lineTo(70, 458);
  ctx.lineTo(-70, 458);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  ctx.fillStyle = "#b18b55";
  ctx.fillRect(-19, 260, 38, 12);
  ctx.fillStyle = "rgba(248, 221, 160, 0.72)";
  ctx.fillRect(-14, 262, 28, 4);

  ctx.strokeStyle = "rgba(255, 247, 218, 0.72)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-44, 380);
  ctx.bezierCurveTo(-37, 366, -26, 361, -17, 357);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 218, 135, 0.75)";
  ctx.beginPath();
  ctx.arc(1, 402, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCaption(ctx) {
  const shade = ctx.createLinearGradient(0, 440, 0, height);
  shade.addColorStop(0, "rgba(16, 20, 21, 0)");
  shade.addColorStop(1, "rgba(16, 20, 21, 0.56)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 420, width, 120);

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(249, 237, 211, 0.91)";
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText("Every great discovery begins somewhere.", width / 2, 496);
}

drawWorkshop();
