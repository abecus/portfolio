import React, { useEffect, useRef } from "react";

// Pythagoras trees in the background of the Work section: S(a, b, d)
// builds a square on the base edge a -> b, then splits the square's far
// edge with a 3-4-5 triangle (theta = 0.6435 rad) and recurses on the
// two sub-edges. A fan of trees grows from the top-left corner
// (downward) and a fan from the bottom-right corner (upward), one
// level at a time when scrolled into view: with progress p,
// shown = p * 11, level d is drawn if d < shown, at alpha scaled by
// min(1, shown - d). Depth maxD = 10 gives 2^11 - 1 = 2,047 squares
// per tree.
const MAX_D = 10;
const THETA = 0.6435;
const DURATION = 2600;

function parseHexColor(value) {
  if (value === "green") return [0, 128, 0];
  const m = /^#([0-9a-f]{6})$/i.exec(value.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(rgb, alpha) {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, alpha))})`;
}

export default function PythagorasTree() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return; // no canvas support (e.g. jsdom in tests)

    let raf = 0;
    let started = false;
    let startTime = 0;
    let progress = 0;
    let resizeTimer = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const accentRgb = () => {
      const raw = getComputedStyle(document.body)
        .getPropertyValue("--accent")
        .trim();
      return parseHexColor(raw) || [0, 128, 0];
    };

    // Draw the whole tree at the given progress (0..1).
    const draw = (p) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const shown = p * (MAX_D + 1);
      const accent = accentRgb();

      // Symmetric fans: trees from the top-left corner grow at 45°
      // (base edge at -45°, normal pointing down-right into the
      // section), and each has an exact 180°-rotated counterpart from
      // the bottom-right corner growing up-left at 45°. Each spec:
      // anchor point, base-edge angle (degrees), side length.
      // Only two trees: one from each corner.
      const topLeft = [{ ax: 0.02 * w, ay: 0.02 * h, side: w / 6.5 }];
      const specs = [
        ...topLeft.map((s) => ({ ...s, angle: -45 })),
        ...topLeft.map((s) => ({
          ax: w - s.ax,
          ay: h - s.ay,
          angle: 135,
          side: s.side,
        })),
      ];

      const S = (pa, pb, d) => {
        if (d > MAX_D || d >= shown) return;
        const v = [pb[0] - pa[0], pb[1] - pa[1]];
        // Outward normal: a FIXED 90° rotation of the edge vector, used
        // at every level. Picking it by sign flips to the wrong side of
        // the leg for some descendants (squares built inside the parent).
        // With the fixed rotation the construction is rotationally
        // invariant, so a rotated root still grows correctly: the
        // top-left fan (base angle -45°) grows down-right at 45°, the
        // bottom-right fan (base angle 135°) grows up-left at 45°.
        const n = [-v[1], v[0]];
        const c = [pb[0] + n[0], pb[1] + n[1]];
        const dd = [pa[0] + n[0], pa[1] + n[1]];
        const fade = Math.min(1, shown - d);
        // Colour lightens with depth: lerp the accent toward white.
        const t = d / MAX_D;
        const rgb = accent.map((ch) => Math.round(ch + (255 - ch) * 0.45 * t));
        ctx.beginPath();
        ctx.moveTo(pa[0], pa[1]);
        ctx.lineTo(pb[0], pb[1]);
        ctx.lineTo(c[0], c[1]);
        ctx.lineTo(dd[0], dd[1]);
        ctx.closePath();
        ctx.fillStyle = rgba(rgb, 0.07 * fade);
        ctx.fill();
        ctx.strokeStyle = rgba(rgb, 0.9 * fade);
        ctx.lineWidth = 1;
        ctx.stroke();
        if (d === MAX_D) return;
        const cos = Math.cos(THETA);
        const sin = Math.sin(THETA);
        const q = [
          dd[0] + cos * (cos * v[0] + sin * n[0]),
          dd[1] + cos * (cos * v[1] + sin * n[1]),
        ];
        S(dd, q, d + 1);
        S(q, c, d + 1);
      };

      for (const spec of specs) {
        const rad = (spec.angle * Math.PI) / 180;
        const a = [spec.ax, spec.ay];
        const b = [spec.ax + spec.side * Math.cos(rad), spec.ay + spec.side * Math.sin(rad)];
        S(a, b, 0);
      }
    };

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / DURATION);
      progress = 1 - (1 - t) * (1 - t);
      draw(progress);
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
        { threshold: 0.25 }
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
    <canvas
      ref={canvasRef}
      className="pythagoras-canvas"
      aria-hidden="true"
    />
  );
}
