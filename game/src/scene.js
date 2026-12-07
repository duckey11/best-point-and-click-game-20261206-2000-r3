// Scene painting: flat shapes, soft shadows, amber lamp light on teal dark.
// Everything is drawn with canvas paths. No images, no external assets.
function drawScene(ctx, state, hoverId, nowMs) {
  drawRoom(ctx, state);
  drawWindow(ctx);
  drawWorkbench(ctx, state);
  drawMantel(ctx, state);
  drawAnselm(ctx, state);
  drawTeapot(ctx, state);
  drawGrandfatherClock(ctx, state);
  drawHotspots(ctx, state, hoverId, nowMs);
  drawEndingGlow(ctx, state);
}

function drawRoom(ctx, state) {
  const wall = ctx.createLinearGradient(0, 0, 0, 600);
  wall.addColorStop(0, '#1d3a40');
  wall.addColorStop(0.7, '#16302f');
  wall.addColorStop(1, '#0f2326');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 600);
  // floor
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, 500, 1280, 100);
  ctx.fillStyle = '#5a3a22';
  for (let x = 0; x < 1280; x += 90) ctx.fillRect(x, 500, 4, 100);
  // warm lamp glow from the hanging oil lamp
  const glow = ctx.createRadialGradient(640, 90, 10, 640, 90, 520);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.34)');
  glow.addColorStop(0.5, 'rgba(255, 170, 70, 0.10)');
  glow.addColorStop(1, 'rgba(255, 170, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 600);
  drawOilLamp(ctx);
  // dust motes in the lamplight
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  const motes = [[300, 150], [700, 120], [950, 260], [420, 300], [1080, 420], [180, 240]];
  for (const m of motes) {
    ctx.beginPath(); ctx.arc(m[0], m[1], 2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawOilLamp(ctx) {
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 46); ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.moveTo(624, 46); ctx.lineTo(656, 46); ctx.lineTo(650, 66); ctx.lineTo(630, 66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffcf7d';
  ctx.beginPath(); ctx.ellipse(640, 84, 12, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c0';
  ctx.beginPath(); ctx.ellipse(640, 84, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
}

function drawWindow(ctx) {
  ctx.fillStyle = '#0e2a33';
  ctx.fillRect(56, 44, 210, 180);
  const sky = ctx.createLinearGradient(0, 44, 0, 224);
  sky.addColorStop(0, '#e8915a');
  sky.addColorStop(0.55, '#c96a7a');
  sky.addColorStop(1, '#3a3a6e');
  ctx.fillStyle = sky;
  ctx.fillRect(66, 54, 190, 160);
  ctx.fillStyle = '#f3e2b8';
  ctx.beginPath(); ctx.arc(216, 84, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a0c';
  ctx.fillRect(66, 128, 190, 5);
  ctx.fillRect(156, 54, 5, 160);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 8;
  ctx.strokeRect(56, 44, 210, 180);
  // rooftops at dusk
  ctx.fillStyle = '#241a2e';
  ctx.beginPath(); ctx.moveTo(66, 214); ctx.lineTo(120, 168); ctx.lineTo(175, 214); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(150, 214); ctx.lineTo(215, 160); ctx.lineTo(256, 214); ctx.closePath(); ctx.fill();
}

function drawWorkbench(ctx, state) {
  // bench top and legs
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(40, 400, 440, 26);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(56, 426, 18, 110);
  ctx.fillRect(446, 426, 18, 110);
  // drawer front, slides out when oiled open
  const slide = state.drawerOpen ? 34 : 0;
  ctx.fillStyle = '#7d4f28';
  ctx.fillRect(110 + slide, 436, 210, 96);
  ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 4;
  ctx.strokeRect(110 + slide, 436, 210, 96);
  ctx.fillStyle = '#c98f4a';
  ctx.beginPath(); ctx.arc(215 + slide, 484, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a0c';
  ctx.beginPath(); ctx.arc(215 + slide, 484, 4, 0, Math.PI * 2); ctx.fill();
  if (state.drawerOpen && !state.keyTaken) {
    // the brass key glints inside the open drawer
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(270 + slide, 470, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(276 + slide, 466, 22, 7);
  }
  // notebook on the bench
  ctx.save();
  ctx.translate(150, 392); ctx.rotate(-0.08);
  ctx.fillStyle = '#f3e2b8'; ctx.fillRect(-34, -22, 68, 44);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.strokeRect(-34, -22, 68, 44);
  ctx.strokeStyle = '#5a3d1a'; ctx.lineWidth = 1.5;
  for (let i = -12; i <= 12; i += 8) { ctx.beginPath(); ctx.moveTo(-26, i); ctx.lineTo(26, i); ctx.stroke(); }
  ctx.restore();
  // oil can on the bench
  if (!state.oilTaken) drawOilCan(ctx, 368, 372);
  // scattered tools
  ctx.strokeStyle = '#9aa0a3'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(420, 396); ctx.lineTo(462, 382); ctx.stroke();
  ctx.fillStyle = '#5a3d1a';
  ctx.beginPath(); ctx.arc(96, 396, 12, 0, Math.PI * 2); ctx.fill();
}

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#3f6d7a';
  ctx.beginPath(); ctx.ellipse(x, y + 8, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a8a99';
  ctx.fillRect(x - 22, y - 18, 44, 28);
  ctx.beginPath(); ctx.moveTo(x + 20, y - 10); ctx.lineTo(x + 40, y - 26); ctx.lineTo(x + 44, y - 18); ctx.lineTo(x + 22, y + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(x, y - 20, 6, 0, Math.PI * 2); ctx.fill();
}

function drawMantel(ctx, state) {
  // mantel shelf across the middle wall
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(480, 216, 440, 20);
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(480, 236, 440, 10);
  // framed picture at the left end of the mantel
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(492, 150, 56, 66);
  ctx.fillStyle = '#e8915a'; ctx.fillRect(499, 157, 42, 52);
  ctx.fillStyle = '#3a3a6e';
  ctx.beginPath(); ctx.arc(520, 192, 14, 0, Math.PI * 2); ctx.fill();
  drawMusicBox(ctx, state);
  drawPip(ctx, state);
}

function drawMusicBox(ctx, state) {
  const x = 622, y = 168;
  // box body
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(x - 46, y + 6, 92, 40);
  ctx.fillStyle = '#a04a3a';
  ctx.fillRect(x - 46, y + 6, 92, 10);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(x - 46, y + 2, 92, 6);
  // lid: closed flat, or swung open once wound
  if (state.boxPlayed) {
    ctx.save();
    ctx.translate(x - 46, y + 4); ctx.rotate(-1.9);
    ctx.fillStyle = '#8a3636'; ctx.fillRect(0, -10, 92, 10);
    ctx.restore();
    // the voice cog glints inside until taken, drawn large so it reads
    if (!state.cogTaken) {
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath(); ctx.arc(x + 10, y - 16, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(x + 10 + Math.cos(a) * 14, y - 16 + Math.sin(a) * 14);
        ctx.lineTo(x + 10 + Math.cos(a) * 22, y - 16 + Math.sin(a) * 22);
        ctx.stroke();
      }
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath(); ctx.arc(x + 10, y - 16, 6, 0, Math.PI * 2); ctx.fill();
    }
    // music notes float up
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 22px Georgia';
    ctx.fillText('\u266A', x + 30, y - 26);
    ctx.fillText('\u266B', x + 52, y - 44);
  } else {
    ctx.fillStyle = '#8a3636';
    ctx.fillRect(x - 46, y - 4, 92, 10);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(x + 34, y + 1, 5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPip(ctx, state) {
  const x = 800, y = 152;
  // perch
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 34, y + 34); ctx.lineTo(x + 34, y + 34); ctx.stroke();
  // brass body: a round shining belly
  const body = ctx.createLinearGradient(x - 24, y - 20, x + 24, y + 30);
  body.addColorStop(0, '#ffe9a0');
  body.addColorStop(0.5, '#d9a441');
  body.addColorStop(1, '#8a5a2b');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(x, y + 8, 24, 26, 0, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath(); ctx.arc(x + 2, y - 20, 15, 0, Math.PI * 2); ctx.fill();
  // beak: open wide when Pip can sing again
  ctx.fillStyle = '#c96a2e';
  if (state.pipFixed) {
    ctx.beginPath(); ctx.moveTo(x + 14, y - 24); ctx.lineTo(x + 30, y - 18); ctx.lineTo(x + 14, y - 14); ctx.closePath(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(x + 14, y - 22); ctx.lineTo(x + 28, y - 18); ctx.lineTo(x + 14, y - 16); ctx.closePath(); ctx.fill();
  }
  // eye
  ctx.fillStyle = '#1d2f33';
  ctx.beginPath(); ctx.arc(x + 6, y - 24, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + 7, y - 25, 1.2, 0, Math.PI * 2); ctx.fill();
  // little brass wing
  ctx.fillStyle = '#b98a2e';
  ctx.beginPath(); ctx.ellipse(x - 16, y + 8, 8, 18, 0.4, 0, Math.PI * 2); ctx.fill();
  // tail feathers
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 14, y + 28); ctx.lineTo(x - 26, y + 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 30); ctx.lineTo(x - 12, y + 46); ctx.stroke();
  // sad droop vs singing sparkle
  if (state.pipFixed) {
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 20px Georgia';
    ctx.fillText('\u266A', x + 30, y - 40);
    ctx.fillText('\u266B', x + 48, y - 20);
  } else {
    ctx.fillStyle = 'rgba(255, 233, 176, 0.7)';
    ctx.font = '16px Georgia';
    ctx.fillText('...', x + 30, y - 30);
  }
  // voice cog fitted on Pip's chest once given
  if (state.pipFixed) {
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(x, y + 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath(); ctx.arc(x, y + 12, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawAnselm(ctx, state) {
  const x = 545, y = 420;
  // soft shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath(); ctx.ellipse(x, 548, 70, 12, 0, 0, Math.PI * 2); ctx.fill();
  // round body, brown apron over a teal shirt
  ctx.fillStyle = '#2e5a63';
  ctx.beginPath(); ctx.ellipse(x, y + 40, 62, 78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.ellipse(x, y + 52, 50, 66, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 50, y - 8, 100, 12);
  // arms
  ctx.strokeStyle = '#2e5a63'; ctx.lineWidth = 18; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 52, y + 10); ctx.lineTo(x - 84, y + 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 52, y + 10); ctx.lineTo(x + 84, y + 62); ctx.stroke();
  // head
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 52, 34, 0, Math.PI * 2); ctx.fill();
  // white beard
  ctx.fillStyle = '#f3ede0';
  ctx.beginPath(); ctx.moveTo(x - 30, y - 40); ctx.quadraticCurveTo(x, y + 22, x + 30, y - 40);
  ctx.quadraticCurveTo(x + 18, y - 6, x, y - 4); ctx.quadraticCurveTo(x - 18, y - 6, x - 30, y - 40); ctx.fill();
  // moustache and nose
  ctx.fillStyle = '#f3ede0';
  ctx.beginPath(); ctx.ellipse(x - 10, y - 44, 12, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 10, y - 44, 12, 5, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d99a6a';
  ctx.beginPath(); ctx.arc(x, y - 52, 6, 0, Math.PI * 2); ctx.fill();
  // eyes under bushy brows
  ctx.fillStyle = '#1d2f33';
  ctx.beginPath(); ctx.arc(x - 13, y - 62, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 13, y - 62, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f3ede0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 20, y - 70); ctx.lineTo(x - 6, y - 68); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y - 68); ctx.lineTo(x + 20, y - 70); ctx.stroke();
  // flat cap
  ctx.fillStyle = '#3a2a16';
  ctx.beginPath(); ctx.ellipse(x, y - 82, 36, 12, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 36, y - 84, 72, 6);
  // a pocket watch chain on the apron
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x + 18, y + 30, 16, 0.3, 2.4); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(x + 30, y + 44, 6, 0, Math.PI * 2); ctx.fill();
}

function drawTeapot(ctx, state) {
  const x = 928, y = 492;
  // little side table
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 52, y + 8, 104, 12);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(x - 8, y + 20, 16, 52);
  // teapot body
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath(); ctx.ellipse(x, y - 8, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a04a3a';
  ctx.beginPath(); ctx.ellipse(x, y - 26, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 28, y - 14); ctx.quadraticCurveTo(x + 48, y - 16, x + 42, y + 2); ctx.lineTo(x + 34, y + 2); ctx.quadraticCurveTo(x + 38, y - 10, x + 28, y - 8); ctx.fill();
  ctx.strokeStyle = '#a04a3a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x - 32, y - 10, 12, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke();
  // steam curls
  ctx.strokeStyle = 'rgba(243, 226, 184, 0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 34); ctx.quadraticCurveTo(x - 14, y - 52, x - 4, y - 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y - 34); ctx.quadraticCurveTo(x + 16, y - 52, x + 6, y - 66); ctx.stroke();
  // two cups
  ctx.fillStyle = '#f3e2b8';
  ctx.fillRect(x - 46, y - 4, 16, 12);
  ctx.fillRect(x + 30, y - 4, 16, 12);
}

function drawGrandfatherClock(ctx, state) {
  const cx = 1105;
  // tall wooden case
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(cx - 82, 60, 164, 500);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(cx - 70, 72, 140, 476);
  ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 4;
  ctx.strokeRect(cx - 82, 60, 164, 500);
  // arched top
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.arc(cx, 60, 82, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(cx, 52, 10, 0, Math.PI * 2); ctx.fill();
  // face
  ctx.fillStyle = '#f3e2b8';
  ctx.beginPath(); ctx.arc(cx, 205, 88, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, 205, 88, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#1d2f33';
  ctx.font = 'bold 24px Georgia';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('12', cx, 135);
  ctx.fillText('3', cx + 66, 205);
  ctx.fillText('6', cx, 275);
  ctx.fillText('9', cx - 66, 205);
  if (state.ending === 'thirteen') {
    ctx.fillStyle = '#7a2e2e';
    ctx.font = 'bold 30px Georgia';
    ctx.fillText('13', cx, 168);
  }
  // hands from the game minutes
  const mins = state.ending === 'thirteen' ? 780 : state.minutes;
  const hourAngle = ((mins % 720) / 720) * Math.PI * 2 - Math.PI / 2;
  const minAngle = ((mins % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1d2f33'; ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, 205); ctx.lineTo(cx + Math.cos(hourAngle) * 46, 205 + Math.sin(hourAngle) * 46); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, 205); ctx.lineTo(cx + Math.cos(minAngle) * 68, 205 + Math.sin(minAngle) * 68); ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(cx, 205, 7, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // pendulum window
  ctx.fillStyle = '#1d2f33';
  ctx.fillRect(cx - 52, 330, 104, 150);
  ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4;
  ctx.strokeRect(cx - 52, 330, 104, 150);
  const swing = state.clockUnlocked || state.stage >= 3 ? Math.sin(Date.now() / 500) * 0.35 : 0;
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 340); ctx.lineTo(cx + Math.sin(swing) * 46, 340 + Math.cos(swing) * 96); ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(cx + Math.sin(swing) * 46, 340 + Math.cos(swing) * 96, 14, 0, Math.PI * 2); ctx.fill();
  // base
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(cx - 90, 548, 180, 14);
}

function drawHotspots(ctx, state, hoverId, nowMs) {
  for (const h of HOTSPOTS) {
    const pulse = 0.5 + 0.5 * Math.sin(nowMs / 450 + h.x);
    const isHover = hoverId === h.id;
    const r = h.r * 0.32 + pulse * 4;
    ctx.strokeStyle = isHover ? '#ffd76a' : 'rgba(255, 207, 125, 0.85)';
    ctx.lineWidth = isHover ? 4 : 2.5;
    ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = isHover ? '#ffd76a' : 'rgba(255, 207, 125, 0.9)';
    ctx.beginPath(); ctx.arc(h.x, h.y, 4.5, 0, Math.PI * 2); ctx.fill();
    // label chip above the dot
    ctx.font = 'bold 14px Georgia';
    const w = ctx.measureText(h.label).width + 16;
    const lx = Math.max(4, Math.min(1280 - w - 4, h.x - w / 2));
    const ly = h.y - h.r - 26;
    ctx.fillStyle = isHover ? 'rgba(255, 215, 106, 0.95)' : 'rgba(18, 38, 43, 0.88)';
    ctx.strokeStyle = '#ffcf7d'; ctx.lineWidth = 1.5;
    roundRect(ctx, lx, ly, w, 22, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = isHover ? '#1d2f33' : '#ffe9b0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(h.label, lx + w / 2, ly + 11);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
}

function drawEndingGlow(ctx, state) {
  if (!state.ending) return;
  if (state.ending === 'midnight') {
    const g = ctx.createRadialGradient(1105, 205, 10, 1105, 205, 420);
    g.addColorStop(0, 'rgba(255, 215, 106, 0.35)');
    g.addColorStop(1, 'rgba(255, 215, 106, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(700, 0, 580, 600);
    ctx.fillStyle = '#ffd76a';
    const stars = [[980, 90], [1040, 60], [1180, 110], [900, 140], [1220, 200]];
    for (const s of stars) {
      ctx.beginPath(); ctx.arc(s[0], s[1], 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (state.ending === 'thirteen') {
    ctx.fillStyle = 'rgba(122, 46, 46, 0.18)';
    ctx.fillRect(0, 0, 1280, 600);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 34px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText('BONGGG x 13', 640, 70);
    ctx.textAlign = 'left';
  } else if (state.ending === 'rest') {
    const g = ctx.createRadialGradient(640, 300, 10, 640, 300, 560);
    g.addColorStop(0, 'rgba(255, 190, 90, 0.28)');
    g.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 600);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
