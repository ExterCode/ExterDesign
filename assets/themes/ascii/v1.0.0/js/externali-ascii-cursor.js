/**
 * externali ascii cursor
 * Decorative glyph cursor: a `+` dot anchored to the pointer and a `[ ]` ring
 * that widens over interactive elements. The native caret is preserved in text
 * fields; the custom cursor is disabled there.
 *
 * Usage:
 *   <script type="module" src="externali-ascii-cursor.js"></script>
 *   <html data-ext-cursor="off"> ... </html> to opt out.
 */

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const INTERACTIVE =
  'a, button, [data-ext-cursor="pointer"], summary, label, select, input[type="checkbox"], input[type="radio"]';
const TEXT =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"]), textarea, [contenteditable="true"]';

function createCursor() {
  const root = document.documentElement;
  const fine = window.matchMedia(FINE_POINTER);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const forced = window.matchMedia("(forced-colors: active)");

  let host = document.querySelector(".ext-cursor");
  let dot;
  let ring;

  if (!host) {
    host = document.createElement("div");
    host.className = "ext-cursor";
    host.setAttribute("aria-hidden", "true");
    dot = document.createElement("span");
    dot.className = "ext-cursor__dot";
    ring = document.createElement("span");
    ring.className = "ext-cursor__ring";
    host.append(dot, ring);
    document.body.append(host);
  } else {
    dot = host.querySelector(".ext-cursor__dot");
    ring = host.querySelector(".ext-cursor__ring");
  }

  if (!dot || !ring) return null;

  let running = false;
  let visible = false;
  let raf = 0;
  let lastFrame = 0;
  let pressTimer = 0;
  let pointerX = -100;
  let pointerY = -100;
  let ringX = -100;
  let ringY = -100;

  function enabled() {
    return fine.matches && !motion.matches && !forced.matches;
  }

  function optedOut() {
    return root.getAttribute("data-ext-cursor") === "off";
  }

  function placeDot() {
    dot.style.setProperty("--ext-cursor-x", `${pointerX.toFixed(2)}px`);
    dot.style.setProperty("--ext-cursor-y", `${pointerY.toFixed(2)}px`);
  }

  function placeRing() {
    ring.style.setProperty("--ext-cursor-x", `${ringX.toFixed(2)}px`);
    ring.style.setProperty("--ext-cursor-y", `${ringY.toFixed(2)}px`);
  }

  function stopLoop() {
    if (!raf) return;
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const elapsed = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    const ease = 1 - Math.exp(-elapsed / 0.055);

    ringX += (pointerX - ringX) * ease;
    ringY += (pointerY - ringY) * ease;
    placeRing();

    if (
      Math.abs(pointerX - ringX) < 0.05 &&
      Math.abs(pointerY - ringY) < 0.05
    ) {
      ringX = pointerX;
      ringY = pointerY;
      placeRing();
      stopLoop();
    }
  }

  function startLoop() {
    if (raf || !visible) return;
    lastFrame = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function show() {
    if (visible) return;
    visible = true;
    ringX = pointerX;
    ringY = pointerY;
    root.classList.add("ext-has-cursor", "ext-cursor-visible");
    placeDot();
    placeRing();
    startLoop();
  }

  function hide() {
    if (!visible) return;
    visible = false;
    stopLoop();
    root.classList.remove(
      "ext-has-cursor",
      "ext-cursor-visible",
      "ext-cursor-pressed",
      "ext-cursor-text",
    );
    ring.classList.remove("ext-cursor__ring--active");
  }

  function clearPress() {
    root.classList.remove("ext-cursor-pressed");
    pressTimer = 0;
  }

  function press() {
    root.classList.add("ext-cursor-pressed");
    if (pressTimer) clearTimeout(pressTimer);
    pressTimer = window.setTimeout(clearPress, 170);
  }

  function updateTargets(event) {
    pointerX = event.clientX;
    pointerY = event.clientY;
    placeDot();

    const element = event.target instanceof Element ? event.target : null;
    const text = Boolean(element?.closest(TEXT));
    const interactive = !text && Boolean(element?.closest(INTERACTIVE));

    root.classList.toggle("ext-cursor-text", text);
    ring.classList.toggle("ext-cursor__ring--active", interactive);

    if (!visible) show();
    else startLoop();
  }

  function onPointerMove(event) {
    if (!running || !enabled() || optedOut() || event.pointerType === "touch") {
      return;
    }
    updateTargets(event);
  }

  function onPointerDown(event) {
    if (!running || !enabled() || optedOut() || event.pointerType === "touch") {
      return;
    }
    pointerX = event.clientX;
    pointerY = event.clientY;
    placeDot();
    press();
  }

  function onPointerUp() {
    if (!running) return;
    clearPress();
  }

  function onPointerLeave() {
    hide();
  }

  function onBlur() {
    hide();
  }

  function onVisibilityChange() {
    if (document.hidden) hide();
  }

  function onModeChange() {
    if (!enabled() || optedOut()) {
      hide();
      return;
    }
    if (visible) startLoop();
  }

  function attach() {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", onBlur);
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    motion.addEventListener("change", onModeChange);
    fine.addEventListener("change", onModeChange);
    forced.addEventListener("change", onModeChange);
  }

  function detach() {
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    window.removeEventListener("pointerup", onPointerUp);
    window.removeEventListener("pointercancel", onPointerUp);
    window.removeEventListener("blur", onBlur);
    document.removeEventListener("pointerleave", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    motion.removeEventListener("change", onModeChange);
    fine.removeEventListener("change", onModeChange);
    forced.removeEventListener("change", onModeChange);
  }

  return {
    start() {
      if (running) return;
      running = true;
      attach();
      onModeChange();
    },
    stop() {
      if (!running) return;
      running = false;
      detach();
      hide();
      if (pressTimer) {
        clearTimeout(pressTimer);
        pressTimer = 0;
      }
    },
  };
}

let controller = null;

export function initCursor() {
  if (controller) return controller;
  controller = createCursor();
  controller?.start();
  return controller;
}

export function destroyCursor() {
  controller?.stop();
  controller = null;
}

if (typeof window !== "undefined") {
  window.Externali = window.Externali || {};
  window.Externali.initCursor = initCursor;
  window.Externali.destroyCursor = destroyCursor;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCursor, { once: true });
  } else {
    initCursor();
  }
}
