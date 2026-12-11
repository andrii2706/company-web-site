/**
 * «Плівка» першого екрана на <canvas> (за мокам «PAV IT — студія розробки»).
 *
 * progress 0 → 1 керується прокруткою: камера від'їжджає від мережевого знака PAV IT,
 * знак розвертається й стає на своє місце праворуч від тексту.
 * Коли з'являться кадри відео від замовника — покладіть їх у public/frames/
 * (f_0001.webp, f_0002.webp, …) і вкажіть їх кількість у FILM_FRAMES.count:
 * тоді замість знака прокрутка програватиме відео кадр за кадром.
 */
export const FILM_FRAMES = { count: 0, path: "/frames/f_", ext: ".webp", pad: 4 };

const GOLD = "197,160,89";
const NODES = [0, 1, 2, 3, 4, 5].map((i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 3;
  return [Math.cos(a), Math.sin(a)] as const;
});
// Детермінований «пил»: однаковий на кожному кадрі й між перезавантаженнями.
const DUST = Array.from({ length: 90 }, (_, i) => [((i * 97) % 1000) / 1000, ((i * 61) % 1000) / 1000, 0.3 + ((i * 37) % 10) / 10] as const);

export interface Film {
  setProgress(progress: number): void;
  destroy(): void;
}

export function createFilm(canvas: HTMLCanvasElement, { animate }: { animate: boolean }): Film {
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let progress = animate ? 0 : 1;
  let clock = animate ? 0 : 2;
  let raf = 0;
  let visible = true;
  const frames: HTMLImageElement[] = [];

  function drawMark(p: number, t: number) {
    if (!ctx) return;
    ctx.fillStyle = "#0d0d0d";
    ctx.fillRect(0, 0, width, height);

    const wide = width > 700;
    const ease = 1 - Math.pow(1 - p, 3);
    const focusX = wide ? width * 0.72 : width * 0.5;
    const focusY = wide ? height * 0.52 : height * 0.36;
    const base = Math.min(width * (wide ? 0.2 : 0.36), height * 0.27);
    const zoom = 7 - ease * 6;
    const radius = base * zoom;
    const cx = focusX + (1 - ease) * width * 0.04;
    const cy = focusY;

    for (const [x, y, s] of DUST) {
      ctx.fillStyle = `rgba(${GOLD},${0.06 + s * 0.12})`;
      const px = (x * width + t * 8 * s) % width;
      const py = (y * height - t * 5 * s + height) % height;
      ctx.fillRect(px, py, 1.2 * s, 1.2 * s);
    }

    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.9);
    glow.addColorStop(0, `rgba(${GOLD},${0.22 - ease * 0.1})`);
    glow.addColorStop(1, `rgba(${GOLD},0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const rot = (1 - ease) * 0.9 + t * 0.03;
    const pts = NODES.map(([x, y]) => [
      cx + (x * Math.cos(rot) - y * Math.sin(rot)) * radius * 0.7,
      cy + (x * Math.sin(rot) + y * Math.cos(rot)) * radius * 0.7,
    ]);

    // орбіта
    ctx.strokeStyle = `rgba(${GOLD},${0.25 + ease * 0.5})`;
    ctx.lineWidth = Math.max(1, zoom * 0.6);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // ребра шестикутника
    ctx.strokeStyle = `rgba(${GOLD},.28)`;
    ctx.lineWidth = Math.max(1, zoom * 0.5);
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.stroke();

    // спиці
    ctx.strokeStyle = "rgba(214,180,111,.9)";
    ctx.lineWidth = Math.max(1.4, zoom * 1.1);
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    // імпульс, що біжить по спицях
    const k = (t * 0.35) % 1;
    ctx.fillStyle = "rgba(255,233,190,.9)";
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.arc(cx + (x - cx) * k, cy + (y - cy) * k, Math.max(1.5, zoom * 0.9), 0, Math.PI * 2);
      ctx.fill();
    }

    // вузли й центр
    ctx.fillStyle = "#c9a458";
    for (const [x, y] of pts) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(4, radius * 0.055), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#e1c07c";
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(7, radius * 0.085), 0, Math.PI * 2);
    ctx.fill();

    // супутник на орбіті
    const sa = t * 0.5 + ease * 3;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(sa) * radius, cy + Math.sin(sa) * radius, Math.max(3, zoom * 1.6), 0, Math.PI * 2);
    ctx.fill();

    // смуга світла, що ковзає під час прокрутки
    const gx = width * (-0.2 + ease * 1.3);
    const sweep = ctx.createLinearGradient(gx - width * 0.2, 0, gx + width * 0.2, height);
    sweep.addColorStop(0, "rgba(255,236,200,0)");
    sweep.addColorStop(0.5, "rgba(255,236,200,.07)");
    sweep.addColorStop(1, "rgba(255,236,200,0)");
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, width, height);
  }

  function drawCover(img: HTMLImageElement) {
    if (!ctx) return;
    const r = Math.max(width / img.naturalWidth, height / img.naturalHeight);
    const w = img.naturalWidth * r;
    const h = img.naturalHeight * r;
    ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);
  }

  function draw() {
    if (!width || !ctx) return;
    if (FILM_FRAMES.count) {
      const index = Math.round(progress * (FILM_FRAMES.count - 1));
      for (let i = index; i >= 0; i--) {
        const img = frames[i];
        if (img?.complete && img.naturalWidth) {
          drawCover(img);
          return;
        }
      }
    }
    drawMark(progress, clock);
  }

  function resize() {
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  for (let i = 0; i < FILM_FRAMES.count; i++) {
    const img = new Image();
    img.decoding = "async";
    img.src = `${FILM_FRAMES.path}${String(i + 1).padStart(FILM_FRAMES.pad, "0")}${FILM_FRAMES.ext}`;
    if (i === 0) img.onload = draw;
    frames.push(img);
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);

  // Жива анімація знака (пил, імпульси) крутиться лише поки перший екран видно.
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  visibility.observe(canvas);

  if (animate && !FILM_FRAMES.count) {
    let last = performance.now();
    const loop = (now: number) => {
      clock += (now - last) / 1000;
      last = now;
      if (visible) draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  return {
    setProgress(value: number) {
      progress = value;
      draw();
    },
    destroy() {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      for (const img of frames) img.onload = null;
    },
  };
}
