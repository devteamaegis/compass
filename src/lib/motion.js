import { useEffect, useRef, useState } from "react";

// Motion primitives. No animation library — everything here is IntersectionObserver
// plus requestAnimationFrame, and every effect degrades to a static state.
//
// The guiding constraint: Compass's audience includes students on old phones and
// metered data. Expensive effects are progressive enhancement and are gated by
// `canAnimateRichly()`, never assumed.

/** True when the user has asked for less motion. */
export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Whether this device should run continuous animation (the hero canvas).
 * Deliberately conservative — a static fallback is always rendered instead, so
 * a false negative costs nothing but a false positive costs someone's battery
 * or data plan.
 */
export function canAnimateRichly() {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;

  const connection = navigator.connection || navigator.webkitConnection;
  if (connection?.saveData) return false;
  if (connection?.effectiveType && /^(slow-)?2g$/.test(connection.effectiveType)) return false;

  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4) return false;
  if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;

  return true;
}

/**
 * Reveal an element once it scrolls into view. Returns a ref to attach and a
 * boolean. Pair with the `.reveal` class, which handles the transition and the
 * reduced-motion opt-out.
 */
export function useReveal({ threshold = 0.15, rootMargin = "0px 0px -8% 0px", once = true } = {}) {
  const ref = useRef(null);

  // Without IntersectionObserver, or with reduced motion, start visible rather
  // than risking content that never appears. Decided at first render so no
  // effect has to synchronously set state.
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined" || prefersReducedMotion()
  );

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, visible];
}

/** Count from 0 to `value` once the element enters view. */
export function useCountUp(value, { duration = 1100 } = {}) {
  const [ref, visible] = useReveal();
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    if (!visible) return;

    let frame;
    const start = performance.now();

    // Reduced motion still goes through rAF — one frame, landing straight on the
    // value. Keeps the state update out of the effect body.
    const duration_ = prefersReducedMotion() ? 0 : duration;

    const tick = (now) => {
      const progress = duration_ === 0 ? 1 : Math.min(1, (now - start) / duration_);
      // easeOutExpo — fast start, long settle, reads as "landing on" a number.
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, value, duration]);

  return [ref, display];
}

/**
 * Vertical parallax. Writes a `--parallax` custom property in pixels rather than
 * setting transform directly, so the consuming stylesheet decides how to use it.
 */
export function useParallax(strength = 0.15) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;

    let frame = null;
    let active = false;

    const update = () => {
      frame = null;
      const rect = node.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -strength;
      node.style.setProperty("--parallax", `${offset.toFixed(2)}px`);
    };

    const onScroll = () => {
      if (frame === null && active) frame = requestAnimationFrame(update);
    };

    // Only listen while the element is actually on screen.
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) onScroll();
    });
    observer.observe(node);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [strength]);

  return ref;
}

/**
 * Track the pointer within an element as 0–1 coordinates, exposed as
 * `--px` / `--py`. Used for the cursor-reactive warm light. Falls back to the
 * element centre on touch devices, where the effect simply doesn't apply.
 */
export function usePointerLight() {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    if (window.matchMedia("(hover: none)").matches) return;

    let frame = null;
    let next = { x: 0.5, y: 0.5 };

    const apply = () => {
      frame = null;
      node.style.setProperty("--px", next.x.toFixed(4));
      node.style.setProperty("--py", next.y.toFixed(4));
    };

    const onMove = (event) => {
      const rect = node.getBoundingClientRect();
      next = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
      };
      if (frame === null) frame = requestAnimationFrame(apply);
    };

    node.addEventListener("pointermove", onMove);
    return () => {
      node.removeEventListener("pointermove", onMove);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}

/** Inline style that staggers a list of `.reveal` children. */
export function stagger(index, step = 60) {
  return { "--reveal-delay": `${index * step}ms` };
}
