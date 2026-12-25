import React, { useEffect, useRef, useState } from "react";

// Barnsley fern: an iterated function system (IFS) of four affine
// transforms, sampled by probability. Points are generated and drawn
// progressively with requestAnimationFrame, so the fern "grows" in real
// time. On wide viewports it sits on the right of the hero; below the
// breakpoint it becomes a dimmed background behind the content.
const TRANSFORMS = [
  { p: 0.85, a: 0.85, b: 0.04, c: -0.04, d: 0.85, e: 0, f: 1.6 },
  { p: 0.07, a: 0.2, b: -0.26, c: 0.23, d: 0.22, e: 0, f: 1.6 },
  { p: 0.07, a: -0.15, b: 0.28, c: 0.26, d: 0.24, e: 0, f: 0.44 },
  { p: 0.01, a: 0, b: 0, c: 0, d: 0.16, e: 0, f: 0 },
];

function nextPoint(x, y) {
  const r = Math.random();
  let t = TRANSFORMS[0];
  if (r < 0.85) t = TRANSFORMS[0];
  else if (r < 0.92) t = TRANSFORMS[1];
  else if (r < 0.99) t = TRANSFORMS[2];
  else t = TRANSFORMS[3];
  return [t.a * x + t.b * y + t.e, t.c * x + t.d * y + t.f];
}

export default function FractalFern() {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState(() =>
    window.innerWidth >= 1024 ? "side" : "background"
  );

  useEffect(() => {
    const onResize = () =>
      setMode(window.innerWidth >= 1024 ? "side" : "background");
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // no canvas support (e.g. jsdom in tests)
    let raf = 0;
    let resizeTimer = 0;
    let points = [];
    let x = 0;
    let y = 0;

    // Fern colour: in the default (light) theme use green lightened by
    // 20% toward white (#008000 -> #339933); in dark theme keep the
    // site accent (orange).
    const accent = () =>
      document.body.classList.contains("dark")
        ? getComputedStyle(document.body).getPropertyValue("--accent").trim() ||
          "#888"
        : "#339933";

    // Fern drawn rotated 90°: py runs horizontally (stem left, tip right),
    // px runs vertically. In background mode, keep the fern's top below
    // the fixed header.
    const drawParams = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const bottomInset = 4;
      const topInset = canvas.classList.contains("fern-canvas--background")
        ? w < 480
          ? Math.min(140, h * 0.2)
          : Math.min(90, h * 0.15)
        : Math.min(64, h * 0.1);
      const availW = Math.max(1, w);
      const availH = Math.max(1, h - topInset - bottomInset);
      // Fern bounding box is 10 units long (py) by 3.84 units wide (px).
      // Fit it inside the available box so it is never cut off at the edges.
      const scale = Math.min(availW / 10, availH / 3.84);
      const offsetX = (w - 10 * scale) / 2;
      const centerY = topInset + availH / 2;
      return { w, h, scale, offsetX, centerY };
    };

    const drawAll = () => {
      const { scale, offsetX, centerY } = drawParams();
      ctx.fillStyle = accent();
      for (const [px, py] of points) {
        ctx.fillRect(offsetX + (10 - py) * scale, centerY + px * scale, 1.6, 1.6);
      }
    };

    const generate = () => {
      cancelAnimationFrame(raf);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      points = [];
      x = 0;
      y = 0;
      for (let i = 0; i < 20; i++) [x, y] = nextPoint(x, y);
      const target = Math.round(
        Math.min(160000, Math.max(20000, w * h * 0.4))
      );
      const batch = () => {
        const { scale, offsetX, centerY } = drawParams();
        ctx.fillStyle = accent();
        for (let k = 0; k < 4000 && points.length < target; k++) {
          [x, y] = nextPoint(x, y);
          points.push([x, y]);
          ctx.fillRect(offsetX + (10 - y) * scale, centerY + x * scale, 1.6, 1.6);
        }
        if (points.length < target) raf = requestAnimationFrame(batch);
      };
      batch();
    };

    generate();

    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(generate, 150);
      });
      observer.observe(canvas);
    }

    // Redraw with the new accent colour when the theme toggles.
    const themeObserver = new MutationObserver(() => {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      drawAll();
    });
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      if (observer) observer.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`fern-canvas fern-canvas--${mode}`}
      aria-hidden="true"
    />
  );
}
