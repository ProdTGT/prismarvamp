"use client";

import { useEffect, useRef, useState } from "react";
import "@/app/happy-christmas/happy-christmas.css";

const TAU = 2 * Math.PI;

function surface(n: number) {
  const c = document.createElement("canvas");
  c.width = c.height = n;
  return c.getContext("2d")!;
}

export default function HappyChristmasCard() {
  const mainRef = useRef<HTMLElement>(null);
  const tableRef = useRef<HTMLCanvasElement>(null);
  const snowRef = useRef<HTMLCanvasElement>(null);
  const sealRef = useRef<HTMLCanvasElement>(null);
  const tileRef = useRef<SVGImageElement>(null);
  const textureRef = useRef<HTMLDivElement>(null);
  const hitRef = useRef<HTMLButtonElement>(null);
  const readRef = useRef<HTMLButtonElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [state, setState] = useState<"closed" | "opening" | "open">("closed");
  const [showControls, setShowControls] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const root = main;

    let seed = 321;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    function paper() {
      const c = surface(360);
      const pixels = c.createImageData(360, 360);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const v = 70 * rand() + 105 * rand() + 70 * rand();
        pixels.data.set([v, v, v, 255], i);
      }
      c.putImageData(pixels, 0, 0);
      for (let i = 0; i < 900; i++) {
        c.beginPath();
        const x = rand() * 360;
        const y = rand() * 360;
        c.moveTo(x, y);
        c.lineTo(x + rand() * 7 - 3.5, y + rand() * 6 - 3);
        c.lineWidth = 0.2 + rand() * 1.3;
        c.strokeStyle = rand() > 0.5 ? "#fff6" : "#130b0466";
        c.stroke();
      }
      const tile = c.canvas.toDataURL("image/jpeg", 0.9);
      tileRef.current?.setAttribute("href", tile);
      if (textureRef.current) textureRef.current.style.backgroundImage = `url(${tile})`;
    }

    function wax() {
      const canvas = sealRef.current;
      if (!canvas) return;
      const c = canvas.getContext("2d");
      if (!c) return;
      const n = canvas.width;
      const stamp = surface(n);
      stamp.translate(n / 2, n / 2);
      stamp.scale(n / 200, n / 200);
      stamp.lineCap = "round";
      stamp.lineJoin = "round";
      stamp.lineWidth = 4.6;
      stamp.beginPath();
      for (let i = 0; i < 6; i++) {
        stamp.moveTo(0, 0);
        stamp.lineTo(0, -49);
        for (const k of [-1, 1] as const) {
          stamp.moveTo(k * 11, -39);
          stamp.lineTo(0, -29);
          stamp.moveTo(k * 14, -27);
          stamp.lineTo(0, -15);
          stamp.moveTo(0, -15);
          stamp.lineTo(8.66 * k, -15);
        }
        stamp.rotate(TAU / 6);
      }
      stamp.stroke();
      stamp.beginPath();
      stamp.arc(0, 0, 57, 0, TAU);
      stamp.lineWidth = 2.2;
      stamp.stroke();
      const mask = surface(n);
      mask.filter = "blur(2.1px)";
      mask.drawImage(stamp.canvas, 0, 0);
      const pattern = mask.getImageData(0, 0, n, n).data;
      const img = c.createImageData(n, n);
      const heights = new Float32Array(n * n);
      for (let i = 0; i < n * n; i++) {
        const x = ((i % n) * 2) / n - 1;
        const y = (Math.floor(i / n) * 2) / n - 1;
        const r = Math.hypot(x, y);
        const a = Math.atan2(y, x);
        const edge =
          0.9 +
          0.036 * Math.cos(a * 4) +
          0.016 * Math.sin(7 * a) +
          0.018 * Math.cos(10 * a) +
          0.009 * Math.sin(17 * a) +
          0.006 * Math.sin(28 * a);
        if (r > edge) continue;
        const b = Math.max(0, (r - 0.654) / (edge - 0.654));
        heights[i] =
          0.052 +
          0.098 * Math.sqrt(Math.max(0, 4 * b * (1 - b))) +
          (0.022 * pattern[i * 4 + 3]) / 255 +
          0.0007 * rand() +
          0.003 * Math.sin(x * 17 + y * 2) * Math.cos(y * 14);
      }
      for (let i = 0; i < n * n; i++) {
        if (!heights[i]) continue;
        const u = ((heights[i + 1] - heights[i - 1]) * n) / 4;
        const v = ((heights[i + n] - heights[i - n]) * n) / 4;
        const len = Math.hypot(u, v, 1);
        const diff = Math.max(0, (0.35 * u + 0.61 * v + 0.7) / len);
        const shine = 85 * Math.pow(Math.max(0, (0.19 * u + 0.33 * v + 0.924) / len), 32);
        const grain = rand() * 7;
        img.data.set(
          [76 + diff * 109 + shine + grain, 6 + diff * 24 + shine + grain, 15 + diff * 22 + shine + grain, 255],
          4 * i,
        );
      }
      c.putImageData(img, 0, 0);
    }

    function table() {
      const canvas = tableRef.current;
      if (!canvas || !main) return;
      const w = main.clientWidth;
      const h = main.clientHeight;
      const d = Math.min(devicePixelRatio, 1.25);
      canvas.width = w * d;
      canvas.height = h * d;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const g = ctx;
      g.setTransform(d, 0, 0, d, 0, 0);
      seed = 220;
      const span = Math.min(640, w * (h > w ? 0.63 : 0.41), h * 0.74);
      const s = span / 500;

      function bough(
        pen: CanvasRenderingContext2D,
        x: number,
        y: number,
        X: number,
        Y: number,
        bend: number,
        weight: number,
      ) {
        const dx = X - x;
        const dy = Y - y;
        const L = Math.hypot(dx, dy);
        const nx = -dy / L;
        const ny = dx / L;
        const px = (t: number) => x + t * dx + nx * bend * t * (1 - t);
        const py = (t: number) => y + t * dy + ny * bend * t * (1 - t);
        pen.beginPath();
        pen.moveTo(x, y);
        pen.quadraticCurveTo((x + X) / 2 + nx * bend * 0.5, (y + Y) / 2 + ny * bend * 0.5, X, Y);
        pen.lineWidth = weight;
        pen.strokeStyle = "#3a3025";
        pen.stroke();
        for (let z = 0; z < 2; z++) {
          const steps = L * 0.42;
          for (let j = 0; j < steps; j++) {
            const t = j / steps;
            const p = px(t);
            const q = py(t);
            const direction = Math.atan2(dy + ny * bend * (1 - 2 * t), dx + nx * bend * (1 - 2 * t));
            const sign = rand() > 0.5 ? 1 : -1;
            const a = direction + sign * (0.21 + rand() * 0.85) * (1 - t ** 6 * 0.62) * (1 - z * 0.19);
            const len = (25 + rand() * 40) * (1 - t * 0.27) * (1 + weight * 0.032);
            const vx = Math.cos(a) * len;
            const vy = Math.sin(a) * len;
            const curve = rand() * 0.19 * sign - 0.03;
            const light = rand() ** 2 * 51 + z * 7 + Math.cos(a) * 7;
            pen.beginPath();
            pen.moveTo(p, q);
            pen.quadraticCurveTo(p + 0.5 * vx - vy * curve, q + 0.5 * vy + vx * curve, p + vx, q + vy);
            pen.lineWidth = 0.8 + rand() * 1.9;
            pen.strokeStyle = `rgb(${9 + light * 0.83},${28 + light * 1.17},${28 + light})`;
            pen.stroke();
            if (z === 2 && rand() < 0.58) {
              const start = 0.1 + rand() * 0.55;
              pen.beginPath();
              pen.moveTo(p + vx * start, q + vy * start);
              pen.quadraticCurveTo(
                p + vx * 0.78 - vy * curve * 0.5,
                q + vy * 0.78 + vx * curve * 0.5,
                p + vx,
                q + vy,
              );
              pen.lineWidth = 0.7 + rand() * 2.9;
              pen.strokeStyle = `rgba(218,239,244,${0.18 + rand() * 0.65})`;
              pen.stroke();
              for (let k = 0; k < 7; k++) {
                const tt = start + rand() * (1 - start);
                pen.beginPath();
                pen.arc(p + vx * tt + rand() * 6 - 3, q + vy * tt + rand() * 7 - 3.5, 0.5 + rand() * 1.9, 0, TAU);
                pen.fillStyle = `rgba(248,253,255,${0.21 + rand() * 0.6})`;
                pen.fill();
              }
            } else if (rand() < 0.38) {
              pen.lineWidth = 0.62;
              pen.strokeStyle = `rgba(210,229,211,${0.05 + rand() * 0.4})`;
              pen.translate(-0.68, -0.65);
              pen.stroke();
              pen.translate(0.68, 0.65);
            }
          }
        }
      }

      function corner(rotate: boolean, scale: number) {
        const temp = surface(Math.ceil(620 * s * d));
        const k = s * d;
        temp.scale(k, k);
        const branches: Array<[number, number, number, number, number, number]> = [
          [-80, -26, 454, 26, -48, 6],
          [12, 0, 337, 101, -49, 5],
          [-15, 15, 129, 229, 68, 6],
          [-20, 93, 6, 336, 8, 4],
          [0, 51, 47, 292, 34, 4],
          [-40, -26, 225, 161, -38, 5],
          [24, 15, 83, 189, -20, 4],
          [38, 7, 250, 58, -14, 3],
          [76, 10, 181, 110, -17, 3],
          [185, 3, 307, 38, 12, 3],
          [-21, 23, 51, 118, 8, 3],
        ];
        for (const [x, y, X, Y, bend, weight] of branches) {
          bough(temp, x, y, X, Y, bend, weight);
        }
        g.save();
        if (rotate) {
          g.translate(w, h);
          g.rotate(Math.PI);
        }
        g.scale(scale, scale);
        g.shadowBlur = 22 * d;
        g.shadowOffsetX = 7 * d;
        g.shadowOffsetY = 14 * d;
        g.shadowColor = "#020609cc";
        g.drawImage(temp.canvas, 0, 0, 620 * s, 620 * s);
        g.shadowColor = "transparent";
        g.scale(s, s);
        for (const [x, y] of [
          [13, 276],
          [51, 211],
          [36, 126],
          [111, 135],
          [147, 66],
          [221, 98],
          [289, 56],
          [356, 16],
          [439, 32],
          [69, 25],
        ] as const) {
          const r = 3.3 + rand() * 2.3;
          const glow = g.createRadialGradient(x, y, 0, x, y, r * 9);
          glow.addColorStop(0, "#fffcda");
          glow.addColorStop(0.12, "#ffe9a8fa");
          glow.addColorStop(0.24, "#ffbb51ad");
          glow.addColorStop(0.49, "#ffaf384e");
          glow.addColorStop(1, "#ff950000");
          g.fillStyle = glow;
          g.fillRect(x - r * 9, y - r * 9, r * 18, r * 18);
          g.beginPath();
          g.ellipse(x, y, r * 0.79, r * 1.17, rand() * 3, 0, TAU);
          g.fillStyle = "#fffde6";
          g.fill();
        }
        g.restore();
      }

      corner(false, 1);
      corner(true, h > w ? 0.96 : 0.84);
    }

    // Seal + paper first (needed for the closed envelope), fir branches after paint.
    paper();
    wax();

    let redraw: ReturnType<typeof setTimeout> | undefined;
    let tableFrame = 0;
    const onResize = () => {
      clearTimeout(redraw);
      redraw = setTimeout(table, 160);
    };
    addEventListener("resize", onResize);
    tableFrame = requestAnimationFrame(() => {
      tableFrame = requestAnimationFrame(table);
    });

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const snowCanvas = snowRef.current;
    let snowId = 0;
    let snowCleanup = () => {};

    if (snowCanvas) {
      const ctx = snowCanvas.getContext("2d")!;
      const sprites = [0.16, 0.48, 0.82].map((blur) => {
        const pen = surface(48);
        const light = pen.createRadialGradient(24, 24, 0, 24, 24, 24);
        light.addColorStop(0, "white");
        light.addColorStop(1 - blur, `rgba(241,252,255,${1 - blur * 0.45})`);
        light.addColorStop(1, "rgba(235,249,255,0)");
        pen.fillStyle = light;
        pen.fillRect(0, 0, 48, 48);
        return pen.canvas;
      });

      type Flake = {
        x: number;
        y: number;
        size: number;
        speed: number;
        drift: number;
        phase: number;
        alpha: number;
        img: HTMLCanvasElement;
      };

      let w = 0;
      let h = 0;
      let flakes: Flake[] = [];
      let last = 0;
      let clock = 0;

      function paint(t: number) {
        const dt = last ? Math.min((t - last) / 1000, 0.07) : 0;
        clock += dt;
        last = t;
        ctx.clearRect(0, 0, w, h);
        for (const f of flakes) {
          f.y = (f.y + dt * f.speed) % (h + 40);
          f.x = (f.x + dt * f.speed * 0.19) % (w + 90);
          const x = f.x - 45 + Math.sin(clock * 0.69 + f.phase) * f.drift + 10 * Math.sin(clock * 0.24);
          const y = f.y - 20;
          const margin = Math.min(1, Math.abs(x - w * 0.5) / (w * 0.21));
          ctx.globalAlpha =
            f.alpha * (0.83 + 0.17 * Math.sin(clock + f.phase)) * (y > h * 0.78 ? 0.22 + 0.78 * margin : 1);
          ctx.drawImage(f.img, x, y, f.size, f.size);
        }
        if (!reduced.matches && !document.hidden) snowId = requestAnimationFrame(paint);
      }

      function restart() {
        cancelAnimationFrame(snowId);
        last = 0;
        paint(performance.now());
      }

      function fit() {
        const ratio = Math.min(devicePixelRatio, 1.25);
        w = root.clientWidth;
        h = root.clientHeight;
        snowCanvas!.width = w * ratio;
        snowCanvas!.height = h * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        flakes = Array.from({ length: Math.min(220, Math.round((w * h) / 7000 + 40)) }, () => {
          const depth = Math.random() ** 2;
          const near = Math.random() < 0.04;
          return {
            x: Math.random() * (w + 90),
            y: Math.random() * (h + 40),
            size: near ? 8 + Math.random() * 11 : 1.2 + depth * 4.6,
            speed: near ? 65 : 11 + depth * 38,
            drift: 5 + Math.random() * 12,
            phase: Math.random() * TAU,
            alpha: near ? 0.18 + Math.random() * 0.35 : 0.32 + Math.random() * 0.62,
            img: sprites[near ? 2 : depth > 0.65 ? 1 : 0],
          };
        });
        restart();
      }

      // Start snow after first paint so it doesn't compete with seal/paper setup.
      const snowStart = requestAnimationFrame(fit);
      reduced.addEventListener("change", restart);
      document.addEventListener("visibilitychange", restart);
      addEventListener("resize", fit);
      snowCleanup = () => {
        cancelAnimationFrame(snowStart);
        cancelAnimationFrame(snowId);
        reduced.removeEventListener("change", restart);
        document.removeEventListener("visibilitychange", restart);
        removeEventListener("resize", fit);
      };
    }

    return () => {
      cancelAnimationFrame(tableFrame);
      clearTimeout(redraw);
      removeEventListener("resize", onResize);
      snowCleanup();
    };
  }, []);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let startTimer: ReturnType<typeof setTimeout> | undefined;

    function startWhenVisible() {
      clearTimeout(startTimer);
      if (document.hidden || stateRef.current !== "closed") return;
      startTimer = setTimeout(
        () => {
          if (stateRef.current === "closed" && !document.hidden) void reveal();
        },
        reduced.matches ? 0 : 450,
      );
    }

    document.addEventListener("visibilitychange", startWhenVisible);
    startWhenVisible();

    return () => {
      clearTimeout(startTimer);
      document.removeEventListener("visibilitychange", startWhenVisible);
    };
  }, []);

  async function reveal() {
    const main = mainRef.current;
    if (!main || stateRef.current === "opening") return;
    setState("opening");
    stateRef.current = "opening";
    if (hitRef.current) hitRef.current.hidden = true;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const anims: Animation[] = [];

    function animate(
      sel: string,
      frames: Keyframe[],
      duration: number,
      delay = 0,
      easing = "cubic-bezier(.4,0,.2,1)",
    ) {
      const el = main!.querySelector(sel) as HTMLElement | null;
      if (!el?.animate) return;
      anims.push(el.animate(frames, { duration, delay, easing, fill: "forwards" }));
    }

    if (!reduced.matches) {
      animate(".hc-seal", [{ transform: "scale(1)" }, { transform: "scale(1.16)", opacity: 1 }, { transform: "scale(.65)", opacity: 0 }], 390);
      animate(".hc-flap", [{ transform: "rotateX(0)" }, { transform: "rotateX(178deg)" }], 840, 240);
      animate(".hc-ink", [{ opacity: 1 }, { opacity: 0 }], 35, 510);
      animate(".hc-lid", [{ zIndex: 3 }, { zIndex: 0 }], 1, 540);
      const start = 790;
      const lift = 970;
      const settle = 790;
      for (const el of [".hc-lid", ".hc-front", ".hc-back"]) {
        animate(
          el,
          [
            { transform: "translateY(0%) scale(var(--small))" },
            { transform: "translateY(125%) scale(var(--small))" },
          ],
          lift,
          start,
          "cubic-bezier(.42,0,.5,1)",
        );
        animate(el, [{ opacity: 1 }, { opacity: 0 }], 330, start + lift - 330);
      }
      animate(
        ".hc-letter",
        [
          { transform: "translateY(0%) scale(var(--paper))", easing: "cubic-bezier(.3,0,.2,1)" },
          {
            transform: "translateY(-8%) scale(var(--paper))",
            offset: lift / (lift + settle),
            easing: "cubic-bezier(.22,.6,.24,1)",
          },
          { transform: "translateY(0%) scale(1)" },
        ],
        lift + settle,
        start,
        "linear",
      );
      await Promise.all(anims.map((a) => a.finished.catch(() => undefined)));
    }

    anims.forEach((a) => a.cancel());
    setState("open");
    stateRef.current = "open";
    setShowControls(true);
    if (hitRef.current) {
      hitRef.current.hidden = false;
      hitRef.current.setAttribute("aria-label", "Read message");
    }
  }

  function onHit() {
    if (stateRef.current === "open") {
      dialogRef.current?.showModal();
    } else {
      void reveal();
    }
  }

  return (
    <div className="hc-page">
      <a className="hc-logo" href="/" aria-label="PrismaTech home">
        <img src="/lp/happy-christmas/logo.png" alt="" width={42} height={46} />
        <span>
          PrismaTech
          <small>Merchant Services</small>
        </span>
      </a>

      <main ref={mainRef} className="hc-main" data-state={state}>
        <canvas id="hc-table" ref={tableRef} aria-hidden="true" />
        <div className="hc-texture" ref={textureRef} />
        <canvas id="hc-snow" ref={snowRef} aria-hidden="true" />

        <div className="hc-scene">
          <div className="hc-layer hc-back" />
          <div className="hc-letter">
            <img
              src="/lp/happy-christmas/letter.webp"
              alt="Christmas card artwork"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <svg className="hc-layer hc-front" viewBox="0 0 1000 630" aria-hidden="true">
            <defs>
              <linearGradient id="hc-side" x2=".85" y2=".4">
                <stop stopColor="#f4eedf" />
                <stop offset=".5" stopColor="#d6cbb6" />
                <stop offset="1" stopColor="#ede4d3" />
              </linearGradient>
              <linearGradient id="hc-bottom" x2=".3" y2="1">
                <stop stopColor="#e1d7c5" />
                <stop offset="1" stopColor="#f6f1e5" />
              </linearGradient>
              <linearGradient id="hc-top" x2=".55" y2="1">
                <stop stopColor="#fffaee" />
                <stop offset="1" stopColor="#ede5d5" />
              </linearGradient>
              <pattern id="hc-fiber" width="360" height="360" patternUnits="userSpaceOnUse">
                <image ref={tileRef} id="hc-tile" width="360" height="360" />
              </pattern>
              <path
                id="hc-sideFold"
                d="M0 3L470 329Q500 348 530 329L1000 3V627Q1000 630 997 630H3Q0 630 0 627Z"
              />
              <path
                id="hc-foot"
                d="M0 628L461 287Q500 262 539 287L1000 628Q1000 630 997 630H3Q0 630 0 628Z"
              />
              <path
                id="hc-topFold"
                d="M0 3Q0 0 3 0H997Q1000 0 1000 3L532 360Q500 382 468 360Z"
              />
            </defs>
            <use href="#hc-sideFold" fill="url(#hc-side)" />
            <use href="#hc-sideFold" fill="url(#hc-fiber)" opacity=".16" />
            <use href="#hc-foot" fill="url(#hc-bottom)" style={{ filter: "drop-shadow(0 -1px 1.5px #56473566)" }} />
            <use href="#hc-foot" fill="url(#hc-fiber)" opacity=".14" />
            <text
              x="500"
              y="552"
              textAnchor="middle"
              fontFamily="Georgia,serif"
              fontSize="24"
              fill="#12402e"
              letterSpacing="5"
            >
              PRISMATECH INC
            </text>
          </svg>

          <div className="hc-layer hc-lid">
            <svg className="hc-flap" viewBox="0 0 1000 630" aria-hidden="true">
              <use href="#hc-topFold" fill="url(#hc-top)" />
              <use href="#hc-topFold" fill="url(#hc-fiber)" opacity=".125" />
              <g className="hc-ink">
                <g
                  fill="none"
                  stroke="#103e30"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  transform="translate(320 93) rotate(-4 180 50) scale(1.055)"
                >
                  <path strokeWidth="3" d="M8 22C-15 12 43 -5 116 6M12 65Q47 50 81 52M67 8Q27 61 10 110" />
                  <path strokeWidth="5.5" d="M59 19Q37 48 17 94" />
                  <path
                    strokeWidth="3"
                    d="M86 61C66 49 46 106 65 98C80 93 98 58 83 61C74 63 85 86 111 56C124 40 98 71 94 96Q119 49 129 59Q132 71 144 62"
                  />
                  <path
                    strokeWidth="3.2"
                    d="M191 56C182 68 169 102 183 95Q196 89 219 54C211 76 178 164 155 147C140 135 180 117 213 96L234 76M252 58C237 49 213 102 231 96C247 92 267 55 249 58C237 62 258 83 283 54C269 76 261 102 275 95Q289 88 310 54C287 103 299 105 339 74"
                  />
                  <path strokeWidth="4.8" d="M190 58Q180 76 179 85M213 69Q204 92 191 114M279 62L271 81M304 66L298 83" />
                  <path strokeWidth="1.6" d="M52 125Q110 107 165 109" />
                </g>
                <g transform="translate(775 85) rotate(13)" fill="none" stroke="#345943" opacity=".83">
                  <path id="hc-ring" d="M-52 0A52 52 0 0 1 52 0" />
                  <circle r="70" strokeWidth="2.8" />
                  <circle r="65" />
                  <circle r="43" strokeWidth="1.5" />
                  <g fontFamily="Arial,sans-serif" stroke="none" fill="#345943" textAnchor="middle">
                    <text fontSize="14" letterSpacing="1.7">
                      <textPath href="#hc-ring" startOffset="50%">
                        CHRISTMAS
                      </textPath>
                    </text>
                    <text y="7" fontSize="17" fontWeight="bold" letterSpacing="1">
                      25 DEC
                    </text>
                    <text y="28" fontSize="14" letterSpacing="2">
                      2026
                    </text>
                    <text y="59" fontSize="11" letterSpacing="3">
                      POST
                    </text>
                  </g>
                  <path strokeWidth="1.7" d="M-34 -9H34M-11 -15L0 -30 11 -15ZM0 -14V-10M-59 0H-50M50 0H59" />
                  <g strokeWidth="2.6">
                    <path id="hc-wave" d="M-193 -28C-160 -48 -117 -9 -85 -28S-52 -32 -38 -28" />
                    <use href="#hc-wave" y="14" />
                    <use href="#hc-wave" y="28" />
                    <use href="#hc-wave" y="42" />
                    <use href="#hc-wave" y="56" />
                  </g>
                </g>
              </g>
            </svg>
          </div>

          <canvas className="hc-seal" ref={sealRef} width={200} height={200} aria-hidden="true" />
          <button
            className="hc-hit"
            ref={hitRef}
            type="button"
            aria-label="Open your Christmas card"
            tabIndex={-1}
            onClick={onHit}
          />
        </div>

        <div className="hc-controls">
          <button
            type="button"
            ref={readRef}
            hidden={!showControls}
            onClick={() => dialogRef.current?.showModal()}
          >
            Read message
          </button>
          <button type="button" ref={againRef} hidden={!showControls} onClick={() => void reveal()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 10a8.5 8.5 0 1 1 1 7M4 3v7h7" />
            </svg>
            Replay
          </button>
        </div>

        <dialog
          className="hc-dialog"
          ref={dialogRef}
          aria-labelledby="hc-greeting"
          onClick={(e) => {
            if (e.target === dialogRef.current) dialogRef.current.close();
          }}
        >
          <h1 id="hc-greeting">Merry Christmas</h1>
          <strong>From Prisma Tech!</strong>
          <p>
            As we celebrate our first steps and the exciting journey ahead, we are grateful to everyone who has
            welcomed us, supported us, and placed their trust in us. Every connection matters, and every partnership
            is an opportunity to grow together.
          </p>
          <p>
            May this Christmas bring you and your loved ones endless joy, peace, and happiness. Here&apos;s to new
            beginnings, meaningful connections, and a bright year ahead!
          </p>
          <p>
            Warmest wishes,
            <br />
            <strong>PRISMATECH INC</strong>
          </p>
          <form method="dialog">
            <button type="submit">Close</button>
          </form>
        </dialog>
      </main>
    </div>
  );
}
