import { useEffect, useRef, useState } from "react";
import { canAnimateRichly } from "../../lib/motion";

// Drifting stars linked by hairlines, with the cursor pulling nearby nodes toward
// it. On-metaphor for navigation and wayfinding rather than decoration.
//
// Three things keep this from being irresponsible:
//   1. `canAnimateRichly()` gates it off entirely on reduced-motion, save-data,
//      slow connections, and low-core / low-memory devices.
//   2. An IntersectionObserver pauses the loop when the hero scrolls away, and
//      visibilitychange pauses it when the tab is backgrounded.
//   3. A static SVG renders in every disabled case, so the section is never empty.

const COUNT_BASE = 46;
const LINK_DISTANCE_MAX = 132;
const POINTER_RADIUS = 168;

// Link distance has to scale with width. A fixed 132px reads as a delicate
// constellation at 1440px and as a tangled web at 375px.
const linkDistanceFor = (width) => Math.min(LINK_DISTANCE_MAX, Math.max(64, width * 0.26));

function seededStars(width, height, count) {
  const stars = [];
  // Deterministic scatter — the same viewport always produces the same field, so
  // the hero doesn't reshuffle on every re-render.
  let seed = 20260727;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: random() * width,
      y: random() * height,
      vx: (random() - 0.5) * 0.14,
      vy: (random() - 0.5) * 0.14,
      r: 1 + random() * 1.7,
      twinkle: random() * Math.PI * 2,
    });
  }
  return stars;
}

function StaticField() {
  // The fallback: the same idea, held still.
  return (
    <svg className="constellation-static" viewBox="0 0 600 460" aria-hidden="true" focusable="false">
      <g stroke="var(--clay)" strokeWidth="0.7" opacity="0.28">
        <path d="M96 128 208 96 300 168 214 236 96 128M300 168 430 132 504 220M214 236 322 300 430 132M322 300 470 336" />
      </g>
      <g fill="var(--clay)">
        {[[96, 128, 2.4], [208, 96, 1.8], [300, 168, 3], [214, 236, 2], [430, 132, 2.6],
          [504, 220, 1.6], [322, 300, 2.2], [470, 336, 1.7]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} opacity={0.75} />
        ))}
      </g>
      <g fill="var(--ink-4)" opacity="0.35">
        {[[150, 320, 1.2], [390, 250, 1.1], [540, 130, 1.3], [60, 220, 1], [250, 400, 1.2],
          [480, 400, 1.1], [560, 300, 1]].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </svg>
  );
}

function Constellation({ className = "" }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  // Evaluated once at first render. This app is client-only (Vite SPA, no SSR),
  // so reading navigator here is safe and avoids a wasted no-canvas pass.
  const [enabled] = useState(canAnimateRichly);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    let width = 0;
    let height = 0;
    let stars = [];
    let linkDistance = LINK_DISTANCE_MAX;
    let frame = null;
    let onScreen = true;
    let time = 0;
    const pointer = { x: -9999, y: -9999 };

    const palette = getComputedStyle(document.documentElement);
    const clay = palette.getPropertyValue("--clay").trim() || "#c25e3a";
    // Warm mid-grey rather than the lightest neutral — on a cream page the
    // lighter tones simply disappear.
    const ink = palette.getPropertyValue("--ink-3").trim() || "#7a706a";

    // Declared before resize so it can paint immediately after a size change —
    // setting canvas.width clears the bitmap.
    let render = () => {};

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // Scale the field with area so a wide desktop isn't sparse and a phone
      // isn't overloaded.
      linkDistance = linkDistanceFor(width);
      const count = Math.round(COUNT_BASE * Math.min(1.5, Math.max(0.4, (width * height) / 520000)));
      stars = seededStars(width, height, count);

      // Setting canvas.width cleared the bitmap — repaint at once so the field
      // is present even when the animation loop is paused.
      render(false);
    };

    // Render is separate from scheduling, so a paused loop still leaves a
    // painted field behind. Without this, a tab loaded in the background shows
    // an empty hero until it is focused.
    render = (advance = true) => {
      if (advance) time += 0.006;
      context.clearRect(0, 0, width, height);

      for (const star of stars) {
        star.x += star.vx;
        star.y += star.vy;

        // Wrap rather than bounce — bouncing reads as a boundary, wrapping reads
        // as an endless sky.
        if (star.x < -20) star.x = width + 20;
        if (star.x > width + 20) star.x = -20;
        if (star.y < -20) star.y = height + 20;
        if (star.y > height + 20) star.y = -20;
      }

      // Links first, so nodes sit on top of their own lines.
      for (let i = 0; i < stars.length; i += 1) {
        for (let j = i + 1; j < stars.length; j += 1) {
          const a = stars[i];
          const b = stars[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);
          if (distance > linkDistance) continue;

          const strength = 1 - distance / linkDistance;
          context.strokeStyle = clay;
          context.globalAlpha = strength * 0.34;
          context.lineWidth = 0.75;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }

      for (const star of stars) {
        const dx = star.x - pointer.x;
        const dy = star.y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const near = distance < POINTER_RADIUS;
        const pull = near ? 1 - distance / POINTER_RADIUS : 0;

        // Cursor draws a faint thread to nearby stars and brightens them.
        if (pull > 0) {
          context.strokeStyle = clay;
          context.globalAlpha = pull * 0.32;
          context.lineWidth = 0.7;
          context.beginPath();
          context.moveTo(star.x, star.y);
          context.lineTo(pointer.x, pointer.y);
          context.stroke();
        }

        const twinkle = 0.62 + Math.sin(time * 2.2 + star.twinkle) * 0.18;
        context.fillStyle = pull > 0.15 ? clay : ink;
        context.globalAlpha = Math.min(1, twinkle + pull * 0.5);
        context.beginPath();
        context.arc(star.x, star.y, star.r + pull * 1.8, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 1;
    };

    const draw = () => {
      frame = null;
      render();
      if (onScreen && !document.hidden) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (frame === null && onScreen && !document.hidden) frame = requestAnimationFrame(draw);
    };

    const stop = () => {
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    };

    const onPointerMove = (event) => {
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    });

    const onVisibility = () => (document.hidden ? stop() : start());

    resize();
    observer.observe(wrap);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    wrap.addEventListener("pointermove", onPointerMove);
    wrap.addEventListener("pointerleave", onPointerLeave);
    start();

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      wrap.removeEventListener("pointermove", onPointerMove);
      wrap.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [enabled]);

  return (
    <div ref={wrapRef} className={`constellation ${className}`} aria-hidden="true">
      {enabled ? <canvas ref={canvasRef} /> : <StaticField />}
    </div>
  );
}

export default Constellation;
