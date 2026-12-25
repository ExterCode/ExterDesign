/**
 * externali ascii backdrop
 * A low-contrast Canvas 2D field of ASCII glyphs. The static black background
 * is the no-JS fallback. The module is decorative, pauses when hidden, respects
 * reduced motion and saveData, and caps the backing store size.
 *
 * Usage:
 *   <div class="ext-backdrop" data-ext-backdrop="ambient" aria-hidden="true"></div>
 *   <div class="ext-backdrop" data-ext-backdrop="hero" aria-hidden="true"></div>
 *   <div class="ext-backdrop" data-ext-backdrop="off" aria-hidden="true"></div>
 */

const CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^*()_+-=[]{}|;:,.?/~";
const TARGET_FPS = 30;
const MAX_PIXELS = 4_200_000;

function randomUnit(x, y, seed) {
  const value = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return value - Math.floor(value);
}

function glyphAt(col, row, seed) {
  const index = Math.floor(randomUnit(col, row, seed) * CHARSET.length);
  return CHARSET[index] || "#";
}

function tokenPx(name, root) {
  const raw = root.getPropertyValue(name).trim();
  const value = Number.parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  if (raw.endsWith("rem")) {
    return value * (Number.parseFloat(root.fontSize) || 16);
  }
  return value;
}

function createBackdrop(container) {
  if (!container || container.dataset.extBackdrop === "off") return null;
  if (container.dataset.extBackdropReady === "true") return null;

  const canvas =
    container instanceof HTMLCanvasElement
      ? container
      : container.querySelector("canvas") || document.createElement("canvas");

  if (!(canvas instanceof HTMLCanvasElement)) return null;
  if (!container.contains(canvas)) container.append(canvas);

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    container.dataset.extBackdropFallback = "canvas2d";
    return null;
  }

  const base = document.createElement("canvas");
  const baseCtx = base.getContext("2d", { alpha: true });
  if (!baseCtx) return null;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  let running = false;
  let reduced = motion.matches;
  let raf = 0;
  let resizeRaf = 0;
  let lastRender = 0;
  let width = 1;
  let height = 1;
  let dpr = 1;
  let fontPx = 12;
  let cellW = 7;
  let cellH = 14;
  let cols = 1;
  let rows = 1;
  let fontFamily = "monospace";
  let ink = "";
  let pointerX = -1000;
  let pointerY = -1000;
  let pointerActive = false;
  let stars = [];
  let ripples = [];

  function setSize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width || window.innerWidth));
    height = Math.max(1, Math.round(rect.height || window.innerHeight));
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let pixels = width * height * dpr * dpr;
    if (pixels > MAX_PIXELS) {
      dpr = Math.max(1, dpr * Math.sqrt(MAX_PIXELS / pixels));
      pixels = width * height * dpr * dpr;
    }

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    base.width = canvas.width;
    base.height = canvas.height;
    baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function measure() {
    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    fontPx = width < 640
      ? tokenPx("--ext-font-size-xs", root)
      : tokenPx("--ext-font-size-md", root);
    if (!fontPx) fontPx = Number.parseFloat(body.fontSize) || 12;
    fontFamily = body.fontFamily || "monospace";
    ink = root.getPropertyValue("--ext-fg").trim();
    ctx.font = `${fontPx}px ${fontFamily}`;
    baseCtx.font = `${fontPx}px ${fontFamily}`;
    cellW = Math.max(5, ctx.measureText("M").width);
    cellH = fontPx * 1.2;
    cols = Math.max(2, Math.ceil(width / cellW));
    rows = Math.max(2, Math.ceil(height / cellH));
  }

  function drawBase() {
    baseCtx.clearRect(0, 0, width, height);
    baseCtx.textBaseline = "top";
    baseCtx.font = `${fontPx}px ${fontFamily}`;
    baseCtx.fillStyle = ink;

    const cx = cols / 2;
    const cy = rows / 2;
    const maxDist = Math.hypot(cx, cy) || 1;

    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (randomUnit(col, row, 7) < 0.24) continue;
        const glyph = glyphAt(col, row, 11);
        const distance = Math.hypot(col - cx, row - cy) / maxDist;
        const centerFade = 0.35 + 0.65 * Math.min(1, distance * 1.35);
        const alpha = (0.05 + randomUnit(col, row, 23) * 0.08) * centerFade;
        baseCtx.globalAlpha = alpha;
        baseCtx.fillText(glyph, col * cellW, row * cellH);
      }
    }
    baseCtx.globalAlpha = 1;
  }

  function build() {
    setSize();
    measure();
    drawBase();

    stars = [];
    const count = Math.max(8, Math.round((cols * rows) / 900));
    for (let i = 0; i < count; i += 1) {
      stars.push({
        col: Math.floor(Math.random() * cols),
        row: Math.floor(Math.random() * rows),
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.7,
      });
    }
  }

  function drawFrame(now) {
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(base, 0, 0, width, height);
    ctx.textBaseline = "top";
    ctx.font = `${fontPx}px ${fontFamily}`;
    ctx.fillStyle = ink;

    const seconds = now * 0.001;

    for (const star of stars) {
      const pulse = 0.5 + 0.5 * Math.sin(seconds * star.speed + star.phase);
      const alpha = 0.08 + pulse * 0.12;
      ctx.globalAlpha = alpha;
      ctx.fillText(
        glyphAt(star.col, star.row, 41),
        star.col * cellW,
        star.row * cellH,
      );
    }

    if (pointerActive) {
      const pc = pointerX / cellW;
      const pr = pointerY / cellH;
      const radius = 5.5;

      for (
        let row = Math.max(0, Math.floor(pr - radius));
        row <= Math.min(rows - 1, Math.ceil(pr + radius));
        row += 1
      ) {
        for (
          let col = Math.max(0, Math.floor(pc - radius));
          col <= Math.min(cols - 1, Math.ceil(pc + radius));
          col += 1
        ) {
          const distance = Math.hypot(col - pc, row - pr);
          if (distance > radius) continue;
          const strength = Math.exp(-Math.pow(distance / (radius * 0.45), 2));
          const alpha = 0.12 + strength * 0.55;
          ctx.globalAlpha = alpha;
          ctx.fillText(glyphAt(col, row, 53), col * cellW, row * cellH);
        }
      }
    }

    for (const ripple of ripples) {
      const age = (now - ripple.start) / 1000;
      if (age > 1.6) continue;
      const radius = 1 + age * 22;
      const fade = Math.max(0, 1 - age / 1.6);
      const pc = ripple.x / cellW;
      const pr = ripple.y / cellH;

      for (
        let row = Math.max(0, Math.floor(pr - radius - 1));
        row <= Math.min(rows - 1, Math.ceil(pr + radius + 1));
        row += 1
      ) {
        for (
          let col = Math.max(0, Math.floor(pc - radius - 1));
          col <= Math.min(cols - 1, Math.ceil(pc + radius + 1));
          col += 1
        ) {
          const distance = Math.hypot(col - pc, row - pr);
          if (Math.abs(distance - radius) > 0.8) continue;
          const alpha = fade * 0.7;
          ctx.globalAlpha = alpha;
          ctx.fillText(glyphAt(col, row, 67), col * cellW, row * cellH);
        }
      }
    }
    ctx.globalAlpha = 1;
    ripples = ripples.filter((ripple) => now - ripple.start < 1600);
  }

  function loop(now) {
    if (!running || reduced || saveData) return;
    raf = requestAnimationFrame(loop);
    if (now - lastRender < 1000 / TARGET_FPS) return;
    lastRender = now;
    drawFrame(now);
  }

  function start() {
    if (running) return;
    running = true;
    reduced = motion.matches;
    build();

    if (reduced || saveData) {
      drawFrame(performance.now());
      return;
    }

    lastRender = 0;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    if (!running) return;
    running = false;
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function onResize() {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      build();
      if (reduced || saveData) drawFrame(performance.now());
    });
  }

  function onPointerMove(event) {
    const rect = container.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
    pointerActive =
      pointerX >= 0 &&
      pointerY >= 0 &&
      pointerX <= rect.width &&
      pointerY <= rect.height;
  }

  function onPointerLeave() {
    pointerActive = false;
  }

  function onClick(event) {
    if (reduced || saveData) return;
    const element = event.target instanceof Element ? event.target : null;
    if (
      element &&
      element.closest("a, button, input, textarea, select, [role='button']")
    ) {
      return;
    }
    const rect = container.getBoundingClientRect();
    ripples.push({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      start: performance.now(),
    });
    if (ripples.length > 4) ripples.shift();
  }

  function onVisibilityChange() {
    if (document.hidden) stop();
    else if (!reduced && !saveData) {
      running = false;
      start();
    }
  }

  function onMotionChange() {
    reduced = motion.matches;
    if (reduced) {
      stop();
      drawFrame(performance.now());
    } else if (!saveData) {
      running = false;
      start();
    }
  }

  const observer =
    typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;

  return {
    start() {
      container.dataset.extBackdropReady = "true";
      observer?.observe(container);
      window.addEventListener("resize", onResize, { passive: true });
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave, {
        passive: true,
      });
      window.addEventListener("click", onClick, { passive: true });
      document.addEventListener("visibilitychange", onVisibilityChange);
      motion.addEventListener("change", onMotionChange);
      start();
    },
    stop() {
      stop();
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motion.removeEventListener("change", onMotionChange);
      container.dataset.extBackdropReady = "false";
    },
  };
}

const controllers = new Map();

export function initBackdrop(element) {
  const targets = element
    ? [element]
    : Array.from(document.querySelectorAll("[data-ext-backdrop]"));

  for (const target of targets) {
    if (!(target instanceof HTMLElement)) continue;
    if (controllers.has(target)) continue;
    const controller = createBackdrop(target);
    if (controller) {
      controllers.set(target, controller);
      controller.start();
    }
  }
}

export function destroyBackdrop(element) {
  if (element) {
    const controller = controllers.get(element);
    controller?.stop();
    controllers.delete(element);
    return;
  }
  for (const controller of controllers.values()) controller.stop();
  controllers.clear();
}

if (typeof window !== "undefined") {
  window.Externali = window.Externali || {};
  window.Externali.initBackdrop = initBackdrop;
  window.Externali.destroyBackdrop = destroyBackdrop;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => initBackdrop(), {
      once: true,
    });
  } else {
    initBackdrop();
  }
}
