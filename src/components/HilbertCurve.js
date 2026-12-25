import React, { useEffect, useRef } from "react";

// Hilbert curve drawn across the whole Projects section as a background:
// generated recursively (order 7 = 2^14 points on a 128x128 grid),
// then drawn progressively segment by segment when scrolled into view.
const ORDER = 7;
const DURATION = 2600;

// Dihedral transforms of a point (x, y) in an m x m grid.
const TRANSFORMS = [
  (x, y, m) => [x, y],
  (x, y, m) => [y, m - 1 - x],
  (x, y, m) => [m - 1 - x, m - 1 - y],
  (x, y, m) => [m - 1 - y, x],
  (x, y, m) => [m - 1 - x, y],
  (x, y, m) => [x, m - 1 - y],
  (x, y, m) => [y, x],
  (x, y, m) => [m - 1 - y, m - 1 - x],
];
// Quadrant transforms for the recursive construction (BL, BR, TR, TL).
const QUAD_TRANSFORMS = [6, 0, 0, 7];

function buildPoints(order) {
  if (order === 0) return [[0, 0]];
  const m = 1 << (order - 1);
  const sub = buildPoints(order - 1);
  const offsets = [
    [0, 0],
    [m, 0],
    [m, m],
    [0, m],
  ];
  const pts = [];
  for (let qi = 0; qi < 4; qi++) {
    for (const [x, y] of sub) {
      const [rx, ry] = TRANSFORMS[QUAD_TRANSFORMS[qi]](x, y, m);
      pts.push([rx + offsets[qi][0], ry + offsets[qi][1]]);
    }
  }
  return pts;
}

export default function HilbertCurve() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // no canvas support (e.g. jsdom in tests)

    const grid = 1 << ORDER;
    const points = buildPoints(ORDER);

    let raf = 0;
    let started = false;
    let startTime = 0;
    let progress = 0;
    let drawnUpTo = 0;
    let resizeTimer = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Keep the backing store in sync with the CSS size (and DPR). Resizing
    // clears the canvas, so callers must do a full redraw when this
    // returns true.
    const syncBackingStore = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        return true;
      }
      return false;
    };

    const draw = (p) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      syncBackingStore();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const pad = 40;
      const toX = (gx) => pad + (gx / (grid - 1)) * (w - 2 * pad);
      const toY = (gy) => pad + (gy / (grid - 1)) * (h - 2 * pad);

      ctx.strokeStyle =
        getComputedStyle(document.body).getPropertyValue("--accent").trim() ||
        "#888";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      const upto = Math.max(1, Math.floor(points.length * p));
      ctx.moveTo(toX(points[0][0]), toY(points[0][1]));
      for (let i = 1; i < upto; i++) {
        ctx.lineTo(toX(points[i][0]), toY(points[i][1]));
      }
      ctx.stroke();
      drawnUpTo = upto;
    };

    // Draw only the segments not yet drawn (incremental, so animating a
    // million-point curve stays fast).
    const drawNew = (p) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      // If the backing store was resized (initial layout, window resize,
      // DPR change), the canvas is blank — fall back to a full redraw
      // instead of drawing only the new segments onto a blank canvas.
      if (syncBackingStore()) {
        draw(p);
        return;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = 40;
      const toX = (gx) => pad + (gx / (grid - 1)) * (w - 2 * pad);
      const toY = (gy) => pad + (gy / (grid - 1)) * (h - 2 * pad);
      const upto = Math.max(1, Math.floor(points.length * p));
      if (upto <= drawnUpTo) return;
      ctx.strokeStyle =
        getComputedStyle(document.body).getPropertyValue("--accent").trim() ||
        "#888";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(toX(points[drawnUpTo][0]), toY(points[drawnUpTo][1]));
      for (let i = drawnUpTo + 1; i < upto; i++) {
        ctx.lineTo(toX(points[i][0]), toY(points[i][1]));
      }
      ctx.stroke();
      drawnUpTo = upto;
    };

    const tick = (now) => {
      // Wait out a zero-size canvas (not laid out yet) instead of burning
      // the animation on a canvas that draws nothing.
      if (canvas.clientWidth === 0 || canvas.clientHeight === 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - startTime) / DURATION);
      progress = 1 - (1 - t) * (1 - t);
      drawNew(progress);
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (started) return;
      started = true;
      if (reduced) {
        progress = 1;
        draw(1);
        return;
      }
      startTime = performance.now();
      raf = requestAnimationFrame(tick);
    };

    let observer = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            start();
            observer.disconnect();
            observer = null;
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(canvas);
    } else {
      start();
    }

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          if (started) draw(progress);
        }, 150);
      });
      resizeObserver.observe(canvas);
    }

    // Redraw with the new accent colour when the theme toggles.
    const themeObserver = new MutationObserver(() => {
      if (started) draw(progress);
    });
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      if (observer) observer.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="hilbert-canvas" aria-hidden="true" />
  );
}
