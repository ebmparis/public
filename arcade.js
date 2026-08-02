// Emerald Bridge LLC — Emerald Arcade
// Two small, dependency-free demos: a penalty-kick mini-game (stand-in for the
// Cape Verde Global Cup game) and a prize spin wheel (stand-in for the
// restaurant loyalty game). Both are illustrative builds a client could
// commission a themed, full version of.

function initSoccerGame(canvas) {
  const ctx = canvas.getContext('2d');
  const W = 640, H = 360;
  canvas.width = W;
  canvas.height = H;

  const zoneAt = (i) => [W / 6, W / 2, (5 * W) / 6][i];
  let goals = 0, attempts = 0, animating = false;
  let ball = { x: W / 2, y: H - 34 };
  let keeperZone = 1;

  const goalsEl = document.querySelector('[data-goals]');
  const attemptsEl = document.querySelector('[data-attempts]');
  const resultEl = document.querySelector('[data-result]');

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0a4433';
    ctx.fillRect(0, 0, W, H);

    // simple pitch stripes
    ctx.fillStyle = 'rgba(243,240,230,0.03)';
    for (let x = 0; x < W; x += 64) ctx.fillRect(x, 0, 32, H);

    // goal frame
    ctx.strokeStyle = '#f3f0e6';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 30, W - 80, 140);

    // net
    ctx.strokeStyle = 'rgba(243,240,230,0.22)';
    ctx.lineWidth = 1;
    for (let x = 40; x <= W - 40; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, 170); ctx.stroke();
    }
    for (let y = 30; y <= 170; y += 20) {
      ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 40, y); ctx.stroke();
    }

    // zone guides
    ctx.strokeStyle = 'rgba(184,143,82,0.45)';
    ctx.setLineDash([5, 5]);
    [W / 3, (2 * W) / 3].forEach((x) => {
      ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, 170); ctx.stroke();
    });
    ctx.setLineDash([]);

    // keeper
    const kx = zoneAt(keeperZone);
    ctx.fillStyle = '#b98f52';
    ctx.fillRect(kx - 22, 74, 44, 58);
    ctx.beginPath(); ctx.arc(kx, 64, 14, 0, Math.PI * 2); ctx.fill();

    // ball
    ctx.beginPath();
    ctx.fillStyle = '#f3f0e6';
    ctx.arc(ball.x, ball.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0d1512';
    ctx.lineWidth = 1;
    ctx.stroke();

    // instruction
    ctx.fillStyle = 'rgba(243,240,230,0.55)';
    ctx.font = '12px "IBM Plex Mono", monospace';
    ctx.fillText('CLICK LEFT / CENTER / RIGHT TO SHOOT', 44, H - 12);
  }

  function shoot(targetZone) {
    if (animating) return;
    animating = true;
    keeperZone = Math.floor(Math.random() * 3);

    const startX = ball.x, startY = ball.y;
    const endX = zoneAt(targetZone), endY = 60;
    const duration = 460;
    const t0 = performance.now();

    function step(t) {
      const p = Math.min(1, (t - t0) / duration);
      ball.x = startX + (endX - startX) * p;
      ball.y = startY + (endY - startY) * p;
      draw();
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        attempts++;
        const saved = keeperZone === targetZone;
        if (!saved) goals++;
        if (goalsEl) goalsEl.textContent = String(goals);
        if (attemptsEl) attemptsEl.textContent = String(attempts);
        if (resultEl) resultEl.textContent = saved ? 'Saved by the keeper!' : 'GOAL! \u26BD';
        setTimeout(() => {
          ball.x = W / 2;
          ball.y = H - 34;
          animating = false;
          draw();
        }, 850);
      }
    }
    requestAnimationFrame(step);
  }

  function handlePick(clientX) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * (W / rect.width);
    const zone = x > (2 * W) / 3 ? 2 : x > W / 3 ? 1 : 0;
    shoot(zone);
  }

  canvas.addEventListener('click', (e) => handlePick(e.clientX));
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches[0]) { handlePick(e.touches[0].clientX); e.preventDefault(); }
  }, { passive: false });

  draw();
}

function initWheel() {
  const canvas = document.getElementById('wheel');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = 220;
  canvas.width = size;
  canvas.height = size;

  const prizes = ['Free Appetizer', '10% Off', 'Try Again', 'Free Dessert', '20% Off', 'Free Drink'];
  const colors = ['#126b4b', '#b98f52', '#0a4433', '#2bb37e', '#8a6c3d', '#17251f'];
  const seg = (Math.PI * 2) / prizes.length;

  function drawWheel() {
    const cx = size / 2, cy = size / 2, r = size / 2 - 4;
    ctx.clearRect(0, 0, size, size);
    prizes.forEach((label, i) => {
      const start = i * seg, end = start + seg;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(243,240,230,0.3)';
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + seg / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#f3f0e6';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.fillText(label, r - 10, 4);
      ctx.restore();
    });
  }
  drawWheel();

  let spinning = false;
  let totalRotation = 0;
  const btn = document.querySelector('[data-spin]');
  const resultEl = document.querySelector('[data-wheel-result]');

  if (btn) {
    btn.addEventListener('click', () => {
      if (spinning) return;
      spinning = true;
      if (resultEl) resultEl.textContent = 'Spinning\u2026';

      const targetIndex = Math.floor(Math.random() * prizes.length);
      const segCenter = targetIndex * seg + seg / 2;
      const pointerAngle = (3 * Math.PI) / 2; // 12 o'clock, clockwise-from-+x convention
      const targetMod = (((pointerAngle - segCenter) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const currentMod = ((totalRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let delta = targetMod - currentMod;
      if (delta < 0) delta += Math.PI * 2;
      const extraSpins = 6 + Math.floor(Math.random() * 3);
      totalRotation += delta + extraSpins * Math.PI * 2;

      canvas.style.transform = `rotate(${totalRotation}rad)`;

      setTimeout(() => {
        spinning = false;
        if (resultEl) resultEl.textContent = `You won: ${prizes[targetIndex]}`;
      }, 4300);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const pitch = document.getElementById('pitch');
  if (pitch) initSoccerGame(pitch);
  initWheel();
});
