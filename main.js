const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const layer = document.createElement('canvas');
const snow = layer.getContext('2d');
const message = document.title;
canvas.setAttribute('aria-label', message);
let w, h, mask, flakes;

function setup() {
  const scale = 1800 / Math.max(innerWidth, innerHeight);
  w = canvas.width = layer.width = Math.round(innerWidth * scale);
  h = canvas.height = layer.height = Math.round(innerHeight * scale);
  snow.textAlign = 'center';
  snow.textBaseline = 'middle';
  snow.font = '100px serif';
  const size = Math.min(h * 0.24, w * 0.85 * 100 / Math.max(1, snow.measureText(message).width));
  snow.font = size + 'px serif';
  snow.fillText(message, w / 2, h / 2);
  mask = snow.getImageData(0, 0, w, h).data;
  snow.clearRect(0, 0, w, h);
  snow.fillStyle = ctx.fillStyle = 'white';
  flakes = Array.from({length: 2500}, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: 0.6 + Math.random() * 1.6, phase: Math.random() * 6.28
  }));
}
function dot(context, p) {
  context.moveTo(p.x + p.r, p.y);
  context.arc(p.x, p.y, p.r, 0, 2 * Math.PI);
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.04, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(layer, 0, 0);
  ctx.beginPath();
  snow.beginPath();
  for (const p of flakes) {
    p.x = (p.x + dt * 55 * Math.sin(now / 900 + p.phase) + w) % w;
    const end = p.y + dt * h * p.r / 8;
    for (; p.y < end; p.y = Math.min(end, p.y + 1)) {
      const i = Math.floor(p.y) * w + Math.floor(p.x);
      if (mask[i * 4 + 3] > 120 && Math.random() < 0.06) {
        dot(snow, p);
        p.y = h;
        break;
      }
    }
    if (p.y >= h) {
      p.y = 0;
      p.x = Math.random() * w;
    }
    dot(ctx, p);
  }
  snow.fill();
  ctx.fill();
  requestAnimationFrame(frame);
}
setup();
window.addEventListener('resize', setup);
requestAnimationFrame(frame);
