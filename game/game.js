"use strict";
/* Orbital Oddities — a spot-the-difference game aboard a space station.
   Pure Canvas 2D, no libraries, no network. Every picture is drawn
   procedurally; the right-hand panel is the same drawing code with a
   handful of deliberate changes switched on. */

const cv = document.getElementById("game");
const ctx = cv.getContext("2d");
const W = 1240, H = 760;
const PANEL = { w: 600, h: 552, y: 148, left: 14, right: 626 };

/* ---------- tiny drawing helpers ---------- */
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fillRR(x, y, w, h, r, color) { ctx.fillStyle = color; rr(x, y, w, h, r); ctx.fill(); }
function circ(x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function ring(x, y, r, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width || 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}
function line(x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width || 3; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function poly(points, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath(); ctx.fill();
}
function text(str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = (weight || 700) + " " + size + "px 'Segoe UI', system-ui, Arial, sans-serif";
  ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
/* Deterministic pseudo-random stream so both panels share identical stars. */
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function starfield(x, y, w, h, seed, count) {
  const rnd = seeded(seed);
  for (let i = 0; i < count; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h, r = 0.8 + rnd() * 1.9;
    circ(sx, sy, r, rnd() > 0.85 ? "#ffe9a8" : "#cfe2ff");
  }
}
function rivets(x, y, w, h, color) {
  ctx.fillStyle = color;
  for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill();
  }
}

/* ---------- Level 1: Observation Deck ---------- */
function drawDeck(v) { // v = 0 left picture, 1 right picture
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, "#2b3a6b"); g.addColorStop(0.72, "#1c2750"); g.addColorStop(1, "#141c3c");
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // wall panels
  ctx.strokeStyle = "rgba(140,175,255,.18)"; ctx.lineWidth = 2;
  for (let x = 75; x < PANEL.w; x += 75) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 452); ctx.stroke(); }
  // giant window onto space
  fillRR(58, 34, 484, 300, 90, "#060a1e");
  ctx.save(); rr(58, 34, 484, 300, 90); ctx.clip();
  starfield(58, 34, 484, 300, 42, 130);
  // Earth, lower left of the window
  circ(168, 330, 118, "#2f7fe0");
  circ(128, 282, 42, "#3fae6a"); circ(196, 318, 34, "#3fae6a"); circ(150, 352, 26, "#35975c");
  ctx.fillStyle = "rgba(255,255,255,.75)";
  for (const [cx, cy, cw] of [[110, 268, 66], [176, 300, 54], [128, 338, 72]]) {
    ctx.beginPath(); ctx.ellipse(cx, cy, cw / 2, 10, -0.25, 0, 7); ctx.fill();
  }
  ring(168, 330, 118, "rgba(150,205,255,.8)", 4);
  // small ringed planet, upper right — its ring is difference #1
  circ(468, 118, 30, "#e8a34e");
  ctx.fillStyle = "#c97f33"; ctx.beginPath(); ctx.ellipse(468, 126, 30, 9, 0, 0, 7); ctx.fill();
  circ(456, 106, 8, "#f4c07a");
  if (v === 1) {
    ctx.strokeStyle = "#ffe1a0"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(468, 122, 52, 15, -0.32, 0, 7); ctx.stroke();
  }
  // satellite drifting past — gone in the right picture (difference #2)
  if (v === 0) {
    fillRR(108, 96, 34, 20, 4, "#d7e3f5");
    fillRR(66, 92, 36, 28, 3, "#3f6fd8"); fillRR(148, 92, 36, 28, 3, "#3f6fd8");
    line(125, 96, 125, 76, "#d7e3f5", 3); circ(125, 72, 5, "#ff5d5d");
  }
  // comet — only in the right picture (difference #3)
  if (v === 1) {
    const cg = ctx.createLinearGradient(238, 66, 322, 108);
    cg.addColorStop(0, "rgba(160,225,255,0)"); cg.addColorStop(1, "rgba(190,240,255,.95)");
    ctx.strokeStyle = cg; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(238, 66); ctx.lineTo(318, 106); ctx.stroke();
    circ(324, 109, 10, "#eaf7ff");
  }
  ctx.restore();
  ctx.strokeStyle = "#8fb4f2"; ctx.lineWidth = 7; rr(58, 34, 484, 300, 90); ctx.stroke();
  rivets(72, 48, 456, 272, "#c9dcff");
  // warning beacon above the window — red vs green (difference #4)
  circ(300, 20, 11, v === 0 ? "#ff4d4d" : "#37e08b");
  ring(300, 20, 15, "rgba(255,255,255,.55)", 3);
  // floor
  ctx.fillStyle = "#232f5c"; ctx.fillRect(0, 452, PANEL.w, 100);
  ctx.strokeStyle = "rgba(140,175,255,.25)"; ctx.lineWidth = 2;
  for (let x = 0; x <= PANEL.w; x += 60) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x - 22, 552); ctx.stroke(); }
  line(0, 452, 600, 452, "#7ea4ea", 4);
  // console desk, left
  fillRR(34, 404, 210, 74, 10, "#31457f");
  fillRR(34, 404, 210, 16, 8, "#465fa3");
  // console screen: bar chart vs pie chart (difference #5)
  fillRR(52, 352, 104, 62, 7, "#0a1430");
  if (v === 0) {
    const bars = [22, 38, 28, 46];
    bars.forEach((bh, i) => fillRR(64 + i * 23, 404 - bh, 15, bh, 3, ["#37e08b", "#ffd75e", "#4db2ff", "#ff8fb2"][i]));
  } else {
    circ(104, 383, 24, "#4db2ff");
    ctx.fillStyle = "#ffd75e"; ctx.beginPath(); ctx.moveTo(104, 383);
    ctx.arc(104, 383, 24, -1.5, 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff8fb2"; ctx.beginPath(); ctx.moveTo(104, 383);
    ctx.arc(104, 383, 24, 0.9, 2.4); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "#6f93d8"; ctx.lineWidth = 3; rr(52, 352, 104, 62, 7); ctx.stroke();
  // keyboard dots + a mug of coffee: orange vs teal (difference #6)
  for (let i = 0; i < 7; i++) circ(66 + i * 17, 438, 4.5, "#a9c6f5");
  fillRR(196, 378, 30, 26, 5, v === 0 ? "#ff8a3d" : "#17b8a6");
  ctx.strokeStyle = v === 0 ? "#ff8a3d" : "#17b8a6"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(230, 391, 9, -1.2, 1.2); ctx.stroke();
  line(204, 368, 200, 356, "rgba(255,255,255,.7)", 3);
  line(216, 368, 220, 356, "rgba(255,255,255,.7)", 3);
  // potted plant — pink blossoms vs plain leaves (difference #7)
  poly([[268, 478], [306, 478], [298, 516], [276, 516]], "#b45a32");
  fillRR(264, 466, 46, 14, 5, "#cf6f42");
  for (const [lx, ly, a] of [[287, 438, -0.5], [268, 448, -1.1], [306, 448, 0.1], [287, 424, 0]]) {
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(a);
    ctx.fillStyle = "#37b06a"; ctx.beginPath(); ctx.ellipse(0, 0, 11, 24, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  if (v === 0) { circ(272, 430, 8, "#ff8fb2"); circ(302, 436, 8, "#ffb3cd"); circ(287, 414, 8, "#ff8fb2"); }
  // telescope on a tripod — brass vs violet (difference #8)
  line(408, 470, 382, 528, "#93a9d4", 7); line(408, 470, 436, 528, "#93a9d4", 7);
  line(408, 470, 408, 528, "#7c93c4", 7);
  ctx.save(); ctx.translate(408, 452); ctx.rotate(-0.62);
  fillRR(-16, -92, 32, 104, 12, v === 0 ? "#d9a441" : "#8b5cf6");
  fillRR(-20, -104, 40, 20, 8, v === 0 ? "#b9822e" : "#6d3fd4");
  circ(0, -104, 11, "#bfe6ff");
  ctx.restore();
  circ(408, 462, 12, "#465fa3");
  // captain's chair — cushion colour swap (difference #9)
  fillRR(492, 420, 62, 74, 16, "#31457f");
  fillRR(502, 432, 42, 50, 12, v === 0 ? "#e0485e" : "#2f9e8f");
  fillRR(484, 486, 78, 18, 9, "#465fa3");
  line(523, 504, 523, 530, "#93a9d4", 8); line(496, 534, 550, 534, "#93a9d4", 8);
  // little robot buddy sweeping the deck (same in both)
  fillRR(120, 486, 44, 40, 12, "#c8d8f2");
  circ(134, 504, 6, "#123"); circ(150, 504, 6, "#123");
  circ(136, 502, 2, "#fff"); circ(152, 502, 2, "#fff");
  line(142, 486, 142, 470, "#93a9d4", 4); circ(142, 466, 6, "#ffd75e");
  line(120, 508, 98, 532, "#93a9d4", 6); line(98, 532, 88, 548, "#ffd75e", 8);
  circ(132, 534, 9, "#31457f"); circ(154, 534, 9, "#31457f");
}

/* ---------- Level 2: Rocket Hangar ---------- */
function drawHangar(v) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, "#3a3f5e"); g.addColorStop(0.75, "#272b45"); g.addColorStop(1, "#1b1e33");
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // open hangar doors onto the night sky
  fillRR(196, 26, 250, 330, 14, "#070b20");
  ctx.save(); rr(196, 26, 250, 330, 14); ctx.clip();
  starfield(196, 26, 250, 330, 7, 90);
  // crescent moon — full moon in the right picture (difference #1)
  circ(398, 78, 26, "#f4ecd2");
  if (v === 0) circ(412, 70, 22, "#070b20");
  ctx.restore();
  ctx.strokeStyle = "#6d76a8"; ctx.lineWidth = 6; rr(196, 26, 250, 330, 14); ctx.stroke();
  for (const dx of [150, 452]) { // door leaves
    fillRR(dx, 26, 42, 330, 8, "#454c78");
    ctx.strokeStyle = "rgba(190,205,255,.3)"; ctx.lineWidth = 2;
    for (let y = 66; y < 350; y += 40) { ctx.beginPath(); ctx.moveTo(dx + 4, y); ctx.lineTo(dx + 38, y); ctx.stroke(); }
  }
  // floor with hazard stripe
  ctx.fillStyle = "#22263f"; ctx.fillRect(0, 452, PANEL.w, 100);
  for (let x = -20; x < 620; x += 44) poly([[x, 452], [x + 22, 452], [x + 10, 472], [x - 12, 472]], "#e8b93d");
  line(0, 452, 600, 452, "#8b96c9", 4);
  ctx.strokeStyle = "rgba(160,175,230,.2)"; ctx.lineWidth = 2;
  for (let x = 40; x < 600; x += 80) { ctx.beginPath(); ctx.moveTo(x, 476); ctx.lineTo(x - 16, 552); ctx.stroke(); }
  // the rocket, centre stage
  poly([[300, 58], [348, 150], [252, 150]], "#e8eefc");           // nose cone
  circ(300, 116, 17, "#7fd0ff"); ring(300, 116, 17, "#31457f", 5);
  fillRR(252, 150, 96, 238, 10, "#dfe8fa");                        // body
  // painted band — red vs teal (difference #2)
  ctx.fillStyle = v === 0 ? "#e0485e" : "#17b8a6"; ctx.fillRect(252, 196, 96, 26);
  text("SS-9", 300, 258, 30, "#31457f", "center", 800);
  // portholes — three vs two (difference #3)
  const ports = v === 0 ? [296, 336, 376] : [296, 356];
  for (const py of ports) { circ(300, py, 14, "#7fd0ff"); ring(300, py, 14, "#31457f", 4); circ(295, py - 5, 4, "#eaf7ff"); }
  poly([[252, 330], [206, 430], [252, 430]], "#e0485e");            // fins
  poly([[348, 330], [394, 430], [348, 430]], "#e0485e");
  poly([[282, 388], [318, 388], [330, 440], [270, 440]], "#5a648f"); // engine bell
  ctx.fillStyle = "rgba(255,170,80,.85)";
  ctx.beginPath(); ctx.ellipse(300, 452, 17, 10, 0, 0, 7); ctx.fill();
  // scaffold tower + ladder, left
  ctx.strokeStyle = "#8b96c9"; ctx.lineWidth = 6;
  line(84, 120, 84, 452, "#8b96c9", 6); line(140, 120, 140, 452, "#8b96c9", 6);
  for (let y = 150; y < 452; y += 42) line(84, y, 140, y, "#6d76a8", 4);
  fillRR(66, 104, 92, 18, 6, "#aab6dd");
  // direction sign on the scaffold — arrow flips (difference #4)
  fillRR(86, 226, 52, 34, 6, "#ffd75e");
  const dir = v === 0 ? 1 : -1;
  poly([[112 + 16 * dir, 243], [112 - 6 * dir, 232], [112 - 6 * dir, 254]], "#333a5e");
  ctx.fillStyle = "#333a5e"; ctx.fillRect(dir > 0 ? 96 : 112, 238, 16, 10);
  // crane arm from the top right; its load changes (difference #5)
  line(600, 44, 452, 44, "#e8b93d", 14); line(452, 44, 452, 128, "#c9d4f2", 4);
  if (v === 0) {
    fillRR(420, 128, 64, 44, 8, "#7a86b8");
    text("O2", 452, 151, 24, "#eaf0ff", "center", 800);
  } else {
    circ(452, 150, 24, "#e0485e"); ring(452, 150, 24, "#ffd75e", 5);
    text("!", 452, 151, 30, "#fff", "center", 800);
  }
  // fuel tank + hose, right — hose colour swap (difference #6)
  fillRR(502, 300, 72, 132, 26, "#b9c6e8");
  ctx.fillStyle = "#8fa3d4"; ctx.fillRect(502, 352, 72, 14);
  circ(538, 330, 17, "#fff"); ring(538, 330, 17, "#31457f", 4);
  line(538, 330, 538 + (v === 0 ? 10 : -11), 330 - 9, "#e0485e", 4); // gauge needle (difference #7)
  ctx.strokeStyle = v === 0 ? "#ff8a3d" : "#8b5cf6"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(506, 420); ctx.quadraticCurveTo(440, 470, 372, 428); ctx.stroke();
  // crates, bottom left — top crate vanishes (difference #8)
  const crate = (x, y, c) => {
    fillRR(x, y, 62, 52, 5, c);
    ctx.strokeStyle = "rgba(60,40,20,.45)"; ctx.lineWidth = 3; rr(x, y, 62, 52, 5); ctx.stroke();
    line(x, y, x + 62, y + 52, "rgba(60,40,20,.35)", 3); line(x + 62, y, x, y + 52, "rgba(60,40,20,.35)", 3);
  };
  crate(28, 478, "#c98d4e"); crate(96, 478, "#b97f42");
  if (v === 0) crate(62, 426, "#d9a45e");
  // astronaut with a checklist — helmet stripe colour (difference #9)
  circ(452, 452, 24, "#eef3ff");                                   // helmet
  ctx.fillStyle = "#2b3a6b"; ctx.beginPath(); ctx.ellipse(452, 456, 15, 13, 0, 0, 7); ctx.fill();
  circ(446, 450, 4, "#bfe6ff");
  ctx.fillStyle = v === 0 ? "#ffd75e" : "#ff5d8f";
  ctx.beginPath(); ctx.arc(452, 452, 24, -2.5, -0.65); ctx.lineTo(452, 452); ctx.closePath(); ctx.fill();
  fillRR(428, 476, 48, 52, 14, "#dfe8fa");                         // suit
  fillRR(440, 486, 24, 18, 4, "#37e08b");
  line(432, 492, 408, 516, "#dfe8fa", 13); line(472, 492, 492, 470, "#dfe8fa", 13);
  fillRR(484, 440, 26, 34, 4, "#fff"); line(490, 452, 504, 452, "#8fa3d4", 3); line(490, 462, 504, 462, "#8fa3d4", 3);
  line(440, 528, 438, 548, "#c8d8f2", 13); line(464, 528, 466, 548, "#c8d8f2", 13);
  // hanging work lamps
  for (const lx of [70, 540]) {
    line(lx, 0, lx, 40, "#6d76a8", 4);
    poly([[lx - 20, 66], [lx + 20, 66], [lx + 9, 40], [lx - 9, 40]], "#31457f");
    circ(lx, 70, 9, "#ffe9a8");
  }
}

/* ---------- Level 3: Hydroponic Garden ---------- */
function leaf(x, y, s, a, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = color || "#37b06a";
  ctx.beginPath(); ctx.ellipse(0, -s / 2, s * 0.34, s / 2, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function drawGarden(v) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL.h);
  g.addColorStop(0, "#173d33"); g.addColorStop(0.75, "#123028"); g.addColorStop(1, "#0c231d");
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL.w, PANEL.h);
  // round porthole with Earth behind the shelves
  circ(512, 92, 62, "#0a1a33"); starfield(452, 34, 120, 116, 99, 36);
  circ(528, 128, 40, "#2f7fe0"); circ(512, 112, 16, "#3fae6a"); circ(544, 136, 12, "#35975c");
  ring(512, 92, 62, "#7fb8a4", 7); rivets(464, 44, 96, 96, "#cfe8dc");
  // grow-light bar — warm vs violet lamps (difference #1)
  fillRR(36, 30, 380, 14, 7, "#2c5a4a");
  for (let i = 0; i < 6; i++) {
    const lx = 70 + i * 62;
    circ(lx, 58, 13, v === 0 ? "#ffd75e" : "#c99aff");
    ctx.fillStyle = v === 0 ? "rgba(255,215,94,.14)" : "rgba(190,140,255,.16)";
    poly([[lx - 12, 66], [lx + 12, 66], [lx + 34, 150], [lx - 34, 150]], ctx.fillStyle);
  }
  // three shelf rows of crops
  const shelf = (y) => {
    fillRR(28, y, 408, 14, 6, "#3d7a63");
    line(48, y + 14, 48, y + 44, "#2c5a4a", 8); line(416, y + 14, 416, y + 44, "#2c5a4a", 8);
    fillRR(28, y - 16, 408, 16, 6, "#26503f"); // nutrient trough
  };
  // row 1: lettuce heads; one turns purple in the right picture (#2)
  shelf(196);
  for (let i = 0; i < 6; i++) {
    const x = 66 + i * 66, purple = v === 1 && i === 3;
    for (const a of [-0.8, -0.35, 0, 0.35, 0.8]) leaf(x, 182, 44, a, purple ? "#9b5de5" : "#37b06a");
    circ(x, 176, 11, purple ? "#c99aff" : "#7ed491");
  }
  // row 2: tomato vines; ripe red vs still-green bunch (#3)
  shelf(330);
  for (let i = 0; i < 5; i++) {
    const x = 78 + i * 82;
    line(x, 316, x + 6, 246, "#2f8f57", 5);
    for (const [lx, ly, a] of [[x - 14, 282, -0.9], [x + 18, 268, 0.9], [x, 252, 0.2]]) leaf(lx, ly, 38, a);
    const ripe = !(v === 1 && i === 1);
    circ(x - 10, 296, 12, ripe ? "#e0485e" : "#8fd14f");
    circ(x + 14, 306, 11, ripe ? "#ff6b81" : "#a5dd6b");
    circ(x + 2, 282, 10, ripe ? "#d93650" : "#7cc24a");
    circ(x - 14, 292, 3.5, "rgba(255,255,255,.8)");
  }
  // row 3: herbs in pots; middle pot colour swap (#4)
  shelf(464);
  for (let i = 0; i < 6; i++) {
    const x = 66 + i * 66;
    poly([[x - 20, 422], [x + 20, 422], [x + 14, 450], [x - 14, 450]],
      i === 2 ? (v === 0 ? "#e07b39" : "#3f8fd8") : "#b45a32");
    for (const a of [-0.7, -0.3, 0, 0.3, 0.7]) leaf(x, 424, 40, a, i % 2 ? "#2f9e63" : "#45c47c");
  }
  // sunflower in the corner — tall vs short (#5)
  const sunTop = v === 0 ? 150 : 216;
  line(556, 512, 556, sunTop + 26, "#2f8f57", 8);
  leaf(540, 420, 52, -1.0); leaf(574, 368, 52, 1.0);
  poly([[522, 512], [590, 512], [578, 552], [534, 552]], "#8a5a34");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save(); ctx.translate(556, sunTop); ctx.rotate(a);
    ctx.fillStyle = "#ffc93d"; ctx.beginPath(); ctx.ellipse(0, -34, 10, 22, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  circ(556, sunTop, 24, "#7a4a21"); circ(548, sunTop - 4, 3, "#4d2c10"); circ(564, sunTop + 6, 3, "#4d2c10");
  // water tank with level gauge — full vs half (#6)
  fillRR(458, 356, 66, 128, 16, "rgba(160,215,255,.28)");
  const lvl = v === 0 ? 104 : 52;
  fillRR(464, 484 - lvl, 54, lvl, 10, "#2f9fd8");
  ctx.strokeStyle = "#9fd8f2"; ctx.lineWidth = 4; rr(458, 356, 66, 128, 16); ctx.stroke();
  text("H2O", 491, 376, 19, "#dff4ff", "center", 800);
  // pipe + valve wheel — red vs yellow wheel (#7)
  line(458, 420, 436, 420, "#7fb8a4", 10); line(436, 420, 436, 464, "#7fb8a4", 10);
  ring(491, 330, 20, v === 0 ? "#e0485e" : "#ffd75e", 7);
  line(491, 312, 491, 348, v === 0 ? "#e0485e" : "#ffd75e", 6);
  line(473, 330, 509, 330, v === 0 ? "#e0485e" : "#ffd75e", 6);
  // watering drone hovering — absent in the right picture (#8)
  if (v === 0) {
    fillRR(150, 96, 58, 30, 14, "#c8d8f2");
    circ(168, 111, 7, "#123"); circ(190, 111, 7, "#123");
    circ(170, 109, 2.4, "#fff"); circ(192, 109, 2.4, "#fff");
    line(132, 92, 226, 92, "#93a9d4", 5);
    for (const px of [132, 226]) { ctx.fillStyle = "rgba(200,220,255,.75)"; ctx.beginPath(); ctx.ellipse(px, 88, 22, 5, 0, 0, 7); ctx.fill(); }
    line(179, 126, 179, 146, "#93a9d4", 6);
    for (const dx of [-12, 0, 12]) line(179 + dx, 150, 179 + dx * 1.6, 172, "rgba(140,210,255,.85)", 4);
  }
  // butterfly over the herbs — orange vs blue (#9)
  const bx = 330, by = 396, wing = v === 0 ? "#ff9f43" : "#54b9ff";
  ctx.fillStyle = wing;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(bx + s * 15, by - 8, 16, 10, s * 0.6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(bx + s * 12, by + 8, 12, 8, -s * 0.5, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#26324a"; ctx.beginPath(); ctx.ellipse(bx, by, 5, 15, 0, 0, 7); ctx.fill();
  line(bx, by - 14, bx - 9, by - 26, "#26324a", 3); line(bx, by - 14, bx + 9, by - 26, "#26324a", 3);
  // floor + harvest crate
  ctx.fillStyle = "#0f2a22"; ctx.fillRect(0, 508, 452, 44);
  fillRR(36, 492, 96, 46, 7, "#8a5a34");
  circ(58, 494, 15, "#e0485e"); circ(86, 488, 16, "#ff8a3d"); circ(112, 494, 15, "#ffd75e");
  leaf(86, 476, 26, 0.3);
  ctx.strokeStyle = "rgba(60,35,15,.5)"; ctx.lineWidth = 3; rr(36, 492, 96, 46, 7); ctx.stroke();
}

/* ---------- levels: where the changes hide (panel coordinates) ---------- */
const LEVELS = [
  {
    name: "Observation Deck", draw: drawDeck, time: 150,
    diffs: [
      { x: 468, y: 118, r: 52, label: "the planet grew a ring" },
      { x: 125, y: 100, r: 52, label: "the satellite drifted away" },
      { x: 300, y: 92, r: 50, label: "a comet streaked past" },
      { x: 300, y: 20, r: 30, label: "the beacon changed colour" },
      { x: 104, y: 383, r: 46, label: "the screen switched charts" },
      { x: 212, y: 391, r: 34, label: "the coffee mug changed colour" },
      { x: 287, y: 430, r: 44, label: "the plant lost its blossoms" },
      { x: 394, y: 404, r: 52, label: "the telescope changed colour" },
      { x: 523, y: 457, r: 48, label: "the chair cushion changed colour" },
    ],
  },
  {
    name: "Rocket Hangar", draw: drawHangar, time: 140,
    diffs: [
      { x: 398, y: 78, r: 40, label: "the moon became full" },
      { x: 300, y: 209, r: 52, label: "the rocket's band changed colour" },
      { x: 300, y: 336, r: 56, label: "a porthole went missing" },
      { x: 112, y: 243, r: 40, label: "the direction sign flipped" },
      { x: 452, y: 150, r: 44, label: "the crane picked up something else" },
      { x: 402, y: 456, r: 44, label: "the fuel hose changed colour" },
      { x: 538, y: 330, r: 34, label: "the pressure gauge moved" },
      { x: 93, y: 452, r: 50, label: "the top crate vanished" },
      { x: 452, y: 444, r: 40, label: "the helmet stripe changed colour" },
    ],
  },
  {
    name: "Hydroponic Garden", draw: drawGarden, time: 130,
    diffs: [
      { x: 226, y: 52, r: 56, label: "the grow lamps changed colour" },
      { x: 264, y: 172, r: 44, label: "one lettuce turned purple" },
      { x: 160, y: 292, r: 46, label: "a tomato bunch is still green" },
      { x: 198, y: 436, r: 40, label: "the middle herb pot changed colour" },
      { x: 556, y: 184, r: 56, label: "the sunflower shrank" },
      { x: 491, y: 430, r: 52, label: "the water tank drained halfway" },
      { x: 491, y: 330, r: 36, label: "the valve wheel changed colour" },
      { x: 179, y: 122, r: 56, label: "the watering drone flew off" },
      { x: 330, y: 396, r: 40, label: "the butterfly changed colour" },
    ],
  },
];

/* ---------- game state ---------- */
const S = {
  level: 0, found: new Set(), score: 0, combo: 0, bestCombo: 0,
  timeLeft: 0, hints: 3, paused: false, over: false, won: false,
  muted: false, message: "", messageUntil: 0,
  marks: [],        // {x,y,kind,until} transient click feedback, panel coords
  hintAt: null,     // {x,y,until}
  shakeUntil: 0, startedAt: 0, totalFound: 0, mistakes: 0,
};
function level() { return LEVELS[S.level]; }
function startLevel(i, keepScore) {
  S.level = i; S.found = new Set(); S.combo = 0;
  S.timeLeft = LEVELS[i].time; S.hints = 3;
  S.paused = false; S.over = false; S.won = false;
  S.marks = []; S.hintAt = null;
  if (!keepScore) { S.score = 0; S.totalFound = 0; S.mistakes = 0; S.bestCombo = 0; }
  say("Level " + (i + 1) + ": " + LEVELS[i].name + " — find " + LEVELS[i].diffs.length + " differences!");
}
function say(msg) { S.message = msg; S.messageUntil = performance.now() + 3400; }

/* ---------- synthesized sound (WebAudio, no files) ---------- */
let audio = null;
function beep(freq, dur, type, gain, when) {
  if (S.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + (when || 0);
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.type = type || "sine"; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch (e) { /* audio is a garnish, never a blocker */ }
}
const sndFound = () => { beep(880, 0.14, "sine", 0.14); beep(1318, 0.2, "sine", 0.12, 0.09); };
const sndWrong = () => beep(160, 0.22, "sawtooth", 0.07);
const sndHint = () => beep(1568, 0.16, "triangle", 0.1);
const sndWin = () => [523, 659, 784, 1046].forEach((f, i) => beep(f, 0.26, "triangle", 0.13, i * 0.13));

/* ---------- rendering ---------- */
function drawPanel(originX, variant, now) {
  ctx.save();
  ctx.translate(originX, PANEL.y);
  rr(0, 0, PANEL.w, PANEL.h, 16); ctx.clip();
  level().draw(variant);
  // rings + check badges on everything found so far, in both pictures
  for (const i of S.found) {
    const d = level().diffs[i];
    ring(d.x, d.y, Math.min(d.r, 46), "#37e08b", 6);
    ring(d.x, d.y, Math.min(d.r, 46), "rgba(255,255,255,.85)", 2);
    circ(d.x + Math.min(d.r, 46) * 0.72, d.y - Math.min(d.r, 46) * 0.72, 15, "#37e08b");
    ring(d.x + Math.min(d.r, 46) * 0.72, d.y - Math.min(d.r, 46) * 0.72, 15, "#fff", 3);
    text("✓", d.x + Math.min(d.r, 46) * 0.72, d.y - Math.min(d.r, 46) * 0.72 + 1, 19, "#07351d", "center", 900);
  }
  // pulsing hint ring
  if (S.hintAt && now < S.hintAt.until) {
    const pulse = 30 + Math.sin(now / 130) * 9;
    ring(S.hintAt.x, S.hintAt.y, pulse, "#ffd75e", 6);
    ring(S.hintAt.x, S.hintAt.y, pulse + 12, "rgba(255,215,94,.5)", 3);
  }
  // transient wrong-click crosses
  for (const m of S.marks) {
    if (now > m.until || m.side !== variant) continue;
    line(m.x - 14, m.y - 14, m.x + 14, m.y + 14, "#ff4d5e", 7);
    line(m.x + 14, m.y - 14, m.x - 14, m.y + 14, "#ff4d5e", 7);
  }
  ctx.restore();
  ctx.strokeStyle = variant === 0 ? "#5f83c9" : "#c9855f"; ctx.lineWidth = 4;
  rr(originX, PANEL.y, PANEL.w, PANEL.h, 16); ctx.stroke();
  fillRR(originX + 14, PANEL.y + 12, 118, 34, 17, "rgba(8,14,36,.78)");
  text(variant === 0 ? "◀ ORIGINAL" : "CHANGED ▶", originX + 73, PANEL.y + 30, 17,
    variant === 0 ? "#a9c6f5" : "#ffc9a3", "center", 800);
}

function starsFor() {
  if (S.mistakes === 0 && S.timeLeft > level().time * 0.35) return 3;
  if (S.mistakes <= 3) return 2;
  return 1;
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}

const BUTTONS = [
  { id: "hint", label: "💡 Hint (H)", x: 858 },
  { id: "pause", label: "⏸ Pause (P)", x: 1000 },
  { id: "restart", label: "↻ Restart (R)", x: 1136 },
];
function drawHUD(now) {
  fillRR(0, 0, W, 136, 0, "#131c40");
  ctx.fillStyle = "#ffd75e"; ctx.fillRect(0, 134, W, 3);
  text("🛰 ORBITAL ODDITIES", 22, 38, 40, "#ffffff", "left", 900);
  text("Spot the difference aboard the space station", 24, 78, 20, "#9db6e8", "left", 600);
  text("LEVEL " + (S.level + 1) + " / 3 · " + level().name.toUpperCase(), 24, 112, 21, "#ffd75e", "left", 800);
  // big readable stat pills
  const pill = (x, w, label, value, color) => {
    fillRR(x, 18, w, 100, 16, "#1d2a5c");
    ctx.strokeStyle = "rgba(140,175,255,.4)"; ctx.lineWidth = 2; rr(x, 18, w, 100, 16); ctx.stroke();
    text(label, x + w / 2, 44, 17, "#9db6e8", "center", 800);
    text(value, x + w / 2, 88, 40, color, "center", 900);
  };
  pill(560, 168, "FOUND", S.found.size + " / " + level().diffs.length, "#37e08b");
  pill(740, 128, "LEFT", String(level().diffs.length - S.found.size), "#ffffff");
  pill(880, 140, "TIME", fmtTime(S.timeLeft), S.timeLeft <= 20 && !S.over ? "#ff6b81" : "#7fd0ff");
  pill(1032, 186, "SCORE", String(S.score), "#ffd75e");
  // bottom bar: message + combo + buttons
  fillRR(0, 708, W, 52, 0, "#131c40");
  const msg = now < S.messageUntil ? S.message :
    (S.combo >= 2 ? "Combo x" + S.combo + " — keep going!" :
      "Click a spot where the two pictures differ.");
  text(msg, 22, 735, 22, "#e8f0ff", "left", 700);
  text("Hints: " + "●".repeat(S.hints) + "○".repeat(3 - S.hints), 640, 735, 21, "#ffd75e", "left", 800);
  for (const b of BUTTONS) {
    const label = b.id === "pause" && S.paused ? "▶ Resume (P)" : b.label;
    fillRR(b.x - 62, 716, 124, 38, 19, "#2a3c7d");
    ctx.strokeStyle = "rgba(160,195,255,.55)"; ctx.lineWidth = 2; rr(b.x - 62, 716, 124, 38, 19); ctx.stroke();
    text(label, b.x, 736, 17, "#ffffff", "center", 800);
  }
}

function drawOverlay(now) {
  if (S.paused && !S.over) {
    ctx.fillStyle = "rgba(5,8,22,.72)"; ctx.fillRect(0, 137, W, 571);
    text("⏸ PAUSED", W / 2, 380, 64, "#ffffff", "center", 900);
    text("Press P or click Resume to keep hunting.", W / 2, 440, 24, "#c9dcff", "center", 600);
    return;
  }
  if (!S.over) return;
  ctx.fillStyle = "rgba(5,8,22,.66)"; ctx.fillRect(0, 137, W, 571);
  fillRR(W / 2 - 320, 232, 640, 356, 24, "#182457");
  ctx.strokeStyle = "#ffd75e"; ctx.lineWidth = 4; rr(W / 2 - 320, 232, 640, 356, 24); ctx.stroke();
  if (S.won) {
    const last = S.level === LEVELS.length - 1;
    text(last ? "🏆 STATION SAVED!" : "🎉 LEVEL CLEAR!", W / 2, 300, 50, "#ffffff", "center", 900);
    const st = starsFor();
    text("★★★".slice(0, st) + "☆☆☆".slice(0, 3 - st), W / 2, 362, 58, "#ffd75e", "center", 900);
    text("Found " + S.found.size + "/" + level().diffs.length +
      "  ·  Time left " + fmtTime(S.timeLeft) +
      "  ·  Best combo x" + Math.max(S.bestCombo, 1), W / 2, 422, 24, "#c9dcff", "center", 700);
    text("Score " + S.score, W / 2, 462, 34, "#37e08b", "center", 900);
    fillRR(W / 2 - 170, 496, 340, 60, 30, "#37b06a");
    text(last ? "▶ Play again" : "▶ Next level: " + LEVELS[S.level + 1].name, W / 2, 527, 25, "#ffffff", "center", 900);
  } else {
    text("⏰ TIME'S UP!", W / 2, 310, 54, "#ff8fa3", "center", 900);
    text("You found " + S.found.size + " of " + level().diffs.length +
      " differences on the " + level().name + ".", W / 2, 380, 25, "#c9dcff", "center", 700);
    text("Score " + S.score, W / 2, 432, 34, "#ffd75e", "center", 900);
    fillRR(W / 2 - 170, 496, 340, 60, 30, "#e07b39");
    text("↻ Try this level again", W / 2, 527, 26, "#ffffff", "center", 900);
  }
}

let lastTick = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (!S.paused && !S.over) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) {
      S.timeLeft = 0; S.over = true; S.won = false;
      say("Time's up!");
      beep(220, 0.4, "triangle", 0.12);
    }
  }
  ctx.save();
  if (now < S.shakeUntil) ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  ctx.fillStyle = "#101736"; ctx.fillRect(-10, -10, W + 20, H + 20);
  drawHUD(now);
  drawPanel(PANEL.left, 0, now);
  drawPanel(PANEL.right, 1, now);
  ctx.restore();
  drawOverlay(now);
  requestAnimationFrame(frame);
}

/* ---------- play ---------- */
function useHint() {
  if (S.paused || S.over) return;
  if (S.hints <= 0) { say("No hints left on this level!"); sndWrong(); return; }
  const remaining = level().diffs.map((d, i) => i).filter((i) => !S.found.has(i));
  if (!remaining.length) return;
  const d = level().diffs[remaining[0]];
  S.hints--; S.score = Math.max(0, S.score - 40);
  S.hintAt = { x: d.x, y: d.y, until: performance.now() + 2600 };
  say("Hint: look inside the pulsing ring (−40 pts).");
  sndHint();
}
function togglePause() {
  if (S.over) return;
  S.paused = !S.paused;
  say(S.paused ? "Paused." : "Back to hunting!");
}
function restart() { startLevel(S.level, S.level > 0); }
function advance() {
  if (S.level < LEVELS.length - 1) startLevel(S.level + 1, true);
  else startLevel(0, false);
}
function panelClick(px, py, side) {
  // nearest unfound difference within its radius wins, so overlapping
  // hotspots (a beacon near a comet) resolve to the closest centre
  let best = -1, bestDist = Infinity;
  level().diffs.forEach((d, i) => {
    if (S.found.has(i)) return;
    const dist = Math.hypot(px - d.x, py - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    S.found.add(best); S.totalFound++;
    S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo);
    const gained = 100 + (S.combo - 1) * 25;
    S.score += gained;
    if (S.hintAt && Math.hypot(px - S.hintAt.x, py - S.hintAt.y) < 70) S.hintAt = null;
    say("✓ Found it: " + level().diffs[best].label + " (+" + gained + ")");
    sndFound();
    if (S.found.size === level().diffs.length) {
      S.over = true; S.won = true;
      const bonus = Math.ceil(S.timeLeft) * 5;
      S.score += bonus;
      say("Level clear! Time bonus +" + bonus);
      sndWin();
    }
  } else {
    // clicking an already-found ring is forgiven; anywhere else costs time
    const onFound = [...S.found].some((i) => {
      const d = level().diffs[i];
      return Math.hypot(px - d.x, py - d.y) <= d.r;
    });
    if (onFound) { say("Already found that one — " + (level().diffs.length - S.found.size) + " to go."); return; }
    S.combo = 0; S.mistakes++;
    S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.marks.push({ x: px, y: py, side: side, until: performance.now() + 900 });
    S.shakeUntil = performance.now() + 260;
    say("✗ No difference there — 5 seconds gone!");
    sndWrong();
  }
}
cv.addEventListener("pointerdown", (ev) => {
  const rect = cv.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (W / rect.width);
  const y = (ev.clientY - rect.top) * (H / rect.height);
  if (S.over) {
    if (x > W / 2 - 170 && x < W / 2 + 170 && y > 496 && y < 556) {
      if (S.won) advance(); else restart();
    }
    return;
  }
  for (const b of BUTTONS) {
    if (x > b.x - 62 && x < b.x + 62 && y > 716 && y < 754) {
      if (b.id === "hint") useHint();
      else if (b.id === "pause") togglePause();
      else restart();
      return;
    }
  }
  if (S.paused) return;
  for (const [side, originX] of [[0, PANEL.left], [1, PANEL.right]]) {
    if (x >= originX && x < originX + PANEL.w && y >= PANEL.y && y < PANEL.y + PANEL.h) {
      panelClick(x - originX, y - PANEL.y, side);
      return;
    }
  }
});
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "p" || k === " ") { ev.preventDefault(); togglePause(); }
  else if (k === "r") restart();
  else if (k === "m") { S.muted = !S.muted; say(S.muted ? "Sound off." : "Sound on."); }
  else if (k === "enter" && S.over) { if (S.won) advance(); else restart(); }
});

/* Small handle for automated playtests; harmless in normal play. */
window.__orbital = { state: S, levels: LEVELS, panel: PANEL, startLevel, useHint };

startLevel(0, false);
requestAnimationFrame(frame);
