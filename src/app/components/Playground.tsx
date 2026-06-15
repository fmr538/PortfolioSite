import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Play, Pause, RotateCcw, Plus, Shuffle } from "lucide-react";

type Tab = "nn" | "kmeans" | "regression" | "velocity";

const TABS: { id: Tab; label: string; blurb: string }[] = [
  {
    id: "nn",
    label: "Neural Network",
    blurb:
      "A 2-8-8-1 MLP (tanh hidden layers, sigmoid output) trained live in your browser with full-batch gradient descent. Watch the decision boundary form.",
  },
  {
    id: "kmeans",
    label: "K-Means",
    blurb:
      "Click the canvas to add points, then step through Lloyd's algorithm: assign each point to its nearest centroid, move centroids to cluster means, repeat.",
  },
  {
    id: "regression",
    label: "Regression",
    blurb:
      "Drag the points and watch a polynomial least-squares fit update in real time. Crank the degree up to see overfitting happen.",
  },
  {
    id: "velocity",
    label: "Velocity API",
    blurb:
      "This one talks to a live server. A Cloudflare Pages Function fits a real least-squares polynomial regression to noisy samples of a hidden velocity signal, then predicts on held-out test points. Watch the train/test gap: raise the degree or noise and the model overfits.",
  },
];

export function Playground() {
  const [tab, setTab] = useState<Tab>("nn");
  const active = TABS.find((t) => t.id === tab)!;

  return (
    <section id="playground" className="py-28 px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <p className="font-mono text-cyan-400 text-sm mb-2"># 02</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">ML Playground</h2>
          <p className="text-slate-400 mb-10 max-w-2xl">
            No libraries — every algorithm below is implemented from scratch in
            TypeScript. The first three run live in your browser; the last one
            calls a real API running on the edge.
          </p>
        </motion.div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === t.id
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-900/70 text-slate-300 hover:text-cyan-400 border border-slate-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 backdrop-blur-sm p-6">
          <p className="text-sm text-slate-400 mb-6 max-w-3xl">{active.blurb}</p>
          {tab === "nn" && <NeuralNetDemo />}
          {tab === "kmeans" && <KMeansDemo />}
          {tab === "regression" && <RegressionDemo />}
          {tab === "velocity" && <VelocityDemo />}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Shared canvas helpers                                            */
/* ---------------------------------------------------------------- */

const W = 560;
const H = 420;

function clearCanvas(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, W, H);
}

function canvasPos(e: React.PointerEvent, canvas: HTMLCanvasElement) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

/* ---------------------------------------------------------------- */
/* 1. Neural network demo                                           */
/* ---------------------------------------------------------------- */

type Dataset = "xor" | "circles" | "spiral";

interface Net {
  sizes: number[];
  w: number[][][]; // [layer][out][in]
  b: number[][];
}

function makeNet(sizes: number[]): Net {
  const w: number[][][] = [];
  const b: number[][] = [];
  for (let l = 0; l < sizes.length - 1; l++) {
    const scale = Math.sqrt(2 / sizes[l]);
    w.push(
      Array.from({ length: sizes[l + 1] }, () =>
        Array.from({ length: sizes[l] }, () => (Math.random() * 2 - 1) * scale)
      )
    );
    b.push(Array.from({ length: sizes[l + 1] }, () => 0));
  }
  return { sizes, w, b };
}

function forward(net: Net, x: number[]): number[][] {
  // returns activations per layer (incl. input)
  const acts = [x];
  let a = x;
  for (let l = 0; l < net.w.length; l++) {
    const out: number[] = [];
    const last = l === net.w.length - 1;
    for (let j = 0; j < net.w[l].length; j++) {
      let z = net.b[l][j];
      for (let i = 0; i < a.length; i++) z += net.w[l][j][i] * a[i];
      out.push(last ? 1 / (1 + Math.exp(-z)) : Math.tanh(z));
    }
    acts.push(out);
    a = out;
  }
  return acts;
}

/** One full-batch gradient descent step; returns mean BCE loss. */
function trainStep(net: Net, X: number[][], Y: number[], lr: number): number {
  const L = net.w.length;
  const gw = net.w.map((lw) => lw.map((r) => r.map(() => 0)));
  const gb = net.b.map((lb) => lb.map(() => 0));
  let loss = 0;

  for (let n = 0; n < X.length; n++) {
    const acts = forward(net, X[n]);
    const p = acts[L][0];
    const y = Y[n];
    loss += -(y * Math.log(p + 1e-9) + (1 - y) * Math.log(1 - p + 1e-9));

    // delta for sigmoid + BCE simplifies to (p - y)
    let delta = [p - y];
    for (let l = L - 1; l >= 0; l--) {
      const aPrev = acts[l];
      for (let j = 0; j < delta.length; j++) {
        gb[l][j] += delta[j];
        for (let i = 0; i < aPrev.length; i++) gw[l][j][i] += delta[j] * aPrev[i];
      }
      if (l > 0) {
        const next: number[] = [];
        for (let i = 0; i < aPrev.length; i++) {
          let s = 0;
          for (let j = 0; j < delta.length; j++) s += net.w[l][j][i] * delta[j];
          next.push(s * (1 - aPrev[i] * aPrev[i])); // tanh'
        }
        delta = next;
      }
    }
  }

  const m = X.length;
  for (let l = 0; l < L; l++) {
    for (let j = 0; j < net.w[l].length; j++) {
      net.b[l][j] -= (lr * gb[l][j]) / m;
      for (let i = 0; i < net.w[l][j].length; i++)
        net.w[l][j][i] -= (lr * gw[l][j][i]) / m;
    }
  }
  return loss / m;
}

function genDataset(kind: Dataset, n = 220): { X: number[][]; Y: number[] } {
  const X: number[][] = [];
  const Y: number[] = [];
  const gauss = () =>
    Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random());

  for (let i = 0; i < n; i++) {
    if (kind === "xor") {
      const sx = Math.random() < 0.5 ? 1 : -1;
      const sy = Math.random() < 0.5 ? 1 : -1;
      X.push([sx * 0.5 + gauss() * 0.18, sy * 0.5 + gauss() * 0.18]);
      Y.push(sx * sy > 0 ? 1 : 0);
    } else if (kind === "circles") {
      const inner = i % 2 === 0;
      const r = inner ? 0.25 + gauss() * 0.05 : 0.7 + gauss() * 0.05;
      const t = Math.random() * 2 * Math.PI;
      X.push([r * Math.cos(t), r * Math.sin(t)]);
      Y.push(inner ? 1 : 0);
    } else {
      const cls = i % 2;
      const t = (i / n) * 3 * Math.PI + cls * Math.PI;
      const r = 0.08 + (i / n) * 0.75;
      X.push([
        r * Math.cos(t) + gauss() * 0.03,
        r * Math.sin(t) + gauss() * 0.03,
      ]);
      Y.push(cls);
    }
  }
  return { X, Y };
}

function NeuralNetDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lossCanvasRef = useRef<HTMLCanvasElement>(null);
  const [dataset, setDataset] = useState<Dataset>("xor");
  const [playing, setPlaying] = useState(true);
  const [lr, setLr] = useState(1.0);
  const [stats, setStats] = useState({ epoch: 0, loss: 0 });

  const state = useRef({
    net: makeNet([2, 8, 8, 1]),
    data: genDataset("xor"),
    epoch: 0,
    losses: [] as number[],
    lr: 1.0,
    playing: true,
  });
  state.current.lr = lr;
  state.current.playing = playing;

  const reset = useCallback((kind: Dataset) => {
    state.current.net = makeNet([2, 8, 8, 1]);
    state.current.data = genDataset(kind);
    state.current.epoch = 0;
    state.current.losses = [];
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const { net, data } = state.current;

    // decision boundary on a coarse grid, upscaled
    const G = 56;
    const img = ctx.createImageData(G, G);
    for (let gy = 0; gy < G; gy++) {
      for (let gx = 0; gx < G; gx++) {
        const x = (gx / (G - 1)) * 2.4 - 1.2;
        const y = -((gy / (G - 1)) * 2.4 - 1.2);
        const p = forward(net, [x, y])[net.w.length][0];
        const idx = (gy * G + gx) * 4;
        // class 1 → cyan, class 0 → violet
        img.data[idx + 0] = Math.round(30 + (1 - p) * 110);
        img.data[idx + 1] = Math.round(20 + p * 160);
        img.data[idx + 2] = Math.round(60 + 130 * Math.max(p, 1 - p));
        img.data[idx + 3] = 255;
      }
    }
    const off = document.createElement("canvas");
    off.width = G;
    off.height = G;
    off.getContext("2d")!.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, G, G, 0, 0, W, H);

    // data points
    for (let i = 0; i < data.X.length; i++) {
      const px = ((data.X[i][0] + 1.2) / 2.4) * W;
      const py = ((-data.X[i][1] + 1.2) / 2.4) * H;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, 2 * Math.PI);
      ctx.fillStyle = data.Y[i] === 1 ? "#22d3ee" : "#c084fc";
      ctx.fill();
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // loss curve
    const lc = lossCanvasRef.current?.getContext("2d");
    if (lc) {
      lc.fillStyle = "#020617";
      lc.fillRect(0, 0, 200, 80);
      const ls = state.current.losses;
      if (ls.length > 1) {
        const max = Math.max(...ls, 0.75);
        lc.beginPath();
        ls.forEach((l, i) => {
          const x = (i / (ls.length - 1)) * 200;
          const y = 78 - (l / max) * 72;
          i === 0 ? lc.moveTo(x, y) : lc.lineTo(x, y);
        });
        lc.strokeStyle = "#22d3ee";
        lc.lineWidth = 1.5;
        lc.stroke();
      }
    }
  }, []);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const s = state.current;
      if (s.playing) {
        let loss = 0;
        for (let k = 0; k < 12; k++) {
          loss = trainStep(s.net, s.data.X, s.data.Y, s.lr);
          s.epoch++;
        }
        s.losses.push(loss);
        if (s.losses.length > 200) s.losses.shift();
        setStats({ epoch: s.epoch, loss });
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [draw]);

  return (
    <DemoLayout
      canvas={
        <canvas ref={canvasRef} width={W} height={H} className="w-full rounded-lg" />
      }
      controls={
        <>
          <ControlGroup label="Dataset">
            <div className="flex gap-2">
              {(["xor", "circles", "spiral"] as Dataset[]).map((d) => (
                <SmallButton
                  key={d}
                  active={dataset === d}
                  onClick={() => {
                    setDataset(d);
                    reset(d);
                  }}
                >
                  {d}
                </SmallButton>
              ))}
            </div>
          </ControlGroup>

          <ControlGroup label={`Learning rate: ${lr.toFixed(1)}`}>
            <input
              type="range"
              min={0.1}
              max={3}
              step={0.1}
              value={lr}
              onChange={(e) => setLr(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </ControlGroup>

          <div className="flex gap-2">
            <SmallButton onClick={() => setPlaying(!playing)}>
              {playing ? <Pause size={14} /> : <Play size={14} />}
              {playing ? "Pause" : "Train"}
            </SmallButton>
            <SmallButton onClick={() => reset(dataset)}>
              <RotateCcw size={14} /> Reset
            </SmallButton>
          </div>

          <div className="font-mono text-xs text-slate-400 space-y-1">
            <div>
              epoch: <span className="text-cyan-400">{stats.epoch}</span>
            </div>
            <div>
              loss: <span className="text-cyan-400">{stats.loss.toFixed(4)}</span>
            </div>
          </div>

          <ControlGroup label="Training loss">
            <canvas
              ref={lossCanvasRef}
              width={200}
              height={80}
              className="w-full rounded border border-slate-800"
            />
          </ControlGroup>
        </>
      }
    />
  );
}

/* ---------------------------------------------------------------- */
/* 2. K-means demo                                                  */
/* ---------------------------------------------------------------- */

const KM_COLORS = ["#22d3ee", "#c084fc", "#f472b6", "#4ade80", "#fbbf24", "#fb7185"];

function randomBlobs(k = 3, per = 40) {
  const pts: { x: number; y: number }[] = [];
  for (let c = 0; c < k; c++) {
    const cx = 80 + Math.random() * (W - 160);
    const cy = 70 + Math.random() * (H - 140);
    for (let i = 0; i < per; i++) {
      pts.push({
        x: cx + (Math.random() + Math.random() + Math.random() - 1.5) * 60,
        y: cy + (Math.random() + Math.random() + Math.random() - 1.5) * 60,
      });
    }
  }
  return pts;
}

function KMeansDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [k, setK] = useState(3);
  const [running, setRunning] = useState(false);
  const [iter, setIter] = useState(0);

  const state = useRef({
    points: randomBlobs(),
    centroids: [] as { x: number; y: number }[],
    assign: [] as number[],
    running: false,
    k: 3,
    iter: 0,
  });
  state.current.running = running;
  state.current.k = k;

  const initCentroids = useCallback(() => {
    const s = state.current;
    const pts = s.points;
    s.centroids = Array.from({ length: s.k }, () =>
      pts.length
        ? { ...pts[Math.floor(Math.random() * pts.length)] }
        : { x: Math.random() * W, y: Math.random() * H }
    );
    s.assign = [];
    s.iter = 0;
    setIter(0);
  }, []);

  const step = useCallback(() => {
    const s = state.current;
    if (!s.centroids.length) return;
    // assign
    s.assign = s.points.map((p) => {
      let best = 0;
      let bd = Infinity;
      s.centroids.forEach((c, ci) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bd) {
          bd = d;
          best = ci;
        }
      });
      return best;
    });
    // update
    let moved = 0;
    s.centroids = s.centroids.map((c, ci) => {
      const mine = s.points.filter((_, i) => s.assign[i] === ci);
      if (!mine.length) return c;
      const nx = mine.reduce((a, p) => a + p.x, 0) / mine.length;
      const ny = mine.reduce((a, p) => a + p.y, 0) / mine.length;
      moved += Math.hypot(nx - c.x, ny - c.y);
      return { x: nx, y: ny };
    });
    s.iter++;
    setIter(s.iter);
    if (moved < 0.5) setRunning(false); // converged
  }, []);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    clearCanvas(ctx);
    const s = state.current;

    s.points.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = s.assign.length ? KM_COLORS[s.assign[i] % KM_COLORS.length] : "#64748b";
      ctx.fill();
    });

    s.centroids.forEach((c, ci) => {
      ctx.strokeStyle = KM_COLORS[ci % KM_COLORS.length];
      ctx.lineWidth = 3;
      const r = 9;
      ctx.beginPath();
      ctx.moveTo(c.x - r, c.y - r);
      ctx.lineTo(c.x + r, c.y + r);
      ctx.moveTo(c.x + r, c.y - r);
      ctx.lineTo(c.x - r, c.y + r);
      ctx.stroke();
    });
  }, []);

  useEffect(() => {
    initCentroids();
  }, [k, initCentroids]);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (state.current.running && t - last > 600) {
        step();
        last = t;
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [draw, step]);

  return (
    <DemoLayout
      canvas={
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full rounded-lg cursor-crosshair"
          onPointerDown={(e) => {
            const p = canvasPos(e, e.currentTarget);
            state.current.points.push(p);
          }}
        />
      }
      controls={
        <>
          <ControlGroup label={`Clusters (k): ${k}`}>
            <input
              type="range"
              min={2}
              max={6}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </ControlGroup>

          <div className="flex flex-wrap gap-2">
            <SmallButton onClick={() => setRunning(!running)}>
              {running ? <Pause size={14} /> : <Play size={14} />}
              {running ? "Pause" : "Run"}
            </SmallButton>
            <SmallButton onClick={step}>
              <Plus size={14} /> Step
            </SmallButton>
            <SmallButton
              onClick={() => {
                state.current.points = randomBlobs(k);
                initCentroids();
              }}
            >
              <Shuffle size={14} /> New data
            </SmallButton>
            <SmallButton onClick={initCentroids}>
              <RotateCcw size={14} /> Re-init
            </SmallButton>
          </div>

          <div className="font-mono text-xs text-slate-400">
            iteration: <span className="text-cyan-400">{iter}</span>
          </div>
          <p className="text-xs text-slate-500">
            Tip: click anywhere on the canvas to add your own points.
          </p>
        </>
      }
    />
  );
}

/* ---------------------------------------------------------------- */
/* 3. Polynomial regression demo                                    */
/* ---------------------------------------------------------------- */

/** Least squares with tiny ridge term, solved by Gaussian elimination. */
function polyfit(xs: number[], ys: number[], degree: number): number[] {
  const n = degree + 1;
  const A: number[][] = Array.from({ length: n }, () => Array(n + 1).fill(0));
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      let s = 0;
      for (let i = 0; i < xs.length; i++) s += Math.pow(xs[i], r + c);
      A[r][c] = s + (r === c ? 1e-8 : 0);
    }
    let s = 0;
    for (let i = 0; i < xs.length; i++) s += ys[i] * Math.pow(xs[i], r);
    A[r][n] = s;
  }
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++)
      if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    [A[col], A[piv]] = [A[piv], A[col]];
    if (Math.abs(A[col][col]) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = A[r][col] / A[col][col];
      for (let c = col; c <= n; c++) A[r][c] -= f * A[col][c];
    }
  }
  return A.map((row, i) => (Math.abs(row[i]) < 1e-12 ? 0 : row[n] / row[i]));
}

function polyval(coef: number[], x: number) {
  let y = 0;
  for (let i = coef.length - 1; i >= 0; i--) y = y * x + coef[i];
  return y;
}

function defaultRegPoints() {
  return Array.from({ length: 12 }, (_, i) => {
    const x = 50 + (i / 11) * (W - 100);
    return { x, y: H / 2 - Math.sin((i / 11) * Math.PI * 1.6) * 110 + (Math.random() - 0.5) * 50 };
  });
}

function RegressionDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [degree, setDegree] = useState(3);
  const [mse, setMse] = useState(0);

  const state = useRef({ points: defaultRegPoints(), dragging: -1, degree: 3 });
  state.current.degree = degree;

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    clearCanvas(ctx);
    const s = state.current;
    const pts = s.points;
    if (pts.length >= 2) {
      // normalize x to [-1,1] for numerical stability
      const nx = (x: number) => (x / W) * 2 - 1;
      const coef = polyfit(
        pts.map((p) => nx(p.x)),
        pts.map((p) => p.y),
        Math.min(s.degree, pts.length - 1)
      );

      // residuals
      ctx.strokeStyle = "rgba(244,114,182,0.4)";
      ctx.lineWidth = 1;
      let err = 0;
      pts.forEach((p) => {
        const fy = polyval(coef, nx(p.x));
        err += (fy - p.y) ** 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, fy);
        ctx.stroke();
      });
      setMse(err / pts.length);

      // curve
      ctx.beginPath();
      for (let px = 0; px <= W; px += 3) {
        const fy = polyval(coef, nx(px));
        px === 0 ? ctx.moveTo(px, fy) : ctx.lineTo(px, fy);
      }
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    pts.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, 2 * Math.PI);
      ctx.fillStyle = i === s.dragging ? "#f472b6" : "#c084fc";
      ctx.fill();
      ctx.strokeStyle = "#020617";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }, []);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [draw]);

  return (
    <DemoLayout
      canvas={
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          className="w-full rounded-lg cursor-grab touch-none"
          onPointerDown={(e) => {
            const pos = canvasPos(e, e.currentTarget);
            const s = state.current;
            const hit = s.points.findIndex(
              (p) => Math.hypot(p.x - pos.x, p.y - pos.y) < 14
            );
            if (hit >= 0) {
              s.dragging = hit;
              e.currentTarget.setPointerCapture(e.pointerId);
            } else {
              s.points.push(pos);
            }
          }}
          onPointerMove={(e) => {
            const s = state.current;
            if (s.dragging < 0) return;
            const pos = canvasPos(e, e.currentTarget);
            s.points[s.dragging] = {
              x: Math.max(0, Math.min(W, pos.x)),
              y: Math.max(0, Math.min(H, pos.y)),
            };
          }}
          onPointerUp={() => {
            state.current.dragging = -1;
          }}
        />
      }
      controls={
        <>
          <ControlGroup label={`Polynomial degree: ${degree}`}>
            <input
              type="range"
              min={1}
              max={9}
              value={degree}
              onChange={(e) => setDegree(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </ControlGroup>

          <div className="flex gap-2">
            <SmallButton
              onClick={() => {
                state.current.points = defaultRegPoints();
              }}
            >
              <RotateCcw size={14} /> Reset points
            </SmallButton>
          </div>

          <div className="font-mono text-xs text-slate-400">
            MSE: <span className="text-cyan-400">{mse.toFixed(1)}</span> px²
          </div>
          <p className="text-xs text-slate-500">
            Drag points to move them, click empty space to add new ones. Pink
            lines show residuals.
          </p>
        </>
      }
    />
  );
}

/* ---------------------------------------------------------------- */
/* 4. Velocity API demo (server-backed)                             */
/* ---------------------------------------------------------------- */

interface TrainPt {
  t: number;
  vx: number;
  vy: number;
}

interface TestPt {
  t: number;
  vx_true: number;
  vy_true: number;
  vx_pred: number;
  vy_pred: number;
}

interface VelResponse {
  generated_at: string;
  params: { n: number; degree: number; noise: number };
  train: TrainPt[];
  test: TestPt[];
  metrics: { train: { mae: number; rmse: number }; test: { mae: number; rmse: number } };
}

function VelocityDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [n, setN] = useState(40);
  const [degree, setDegree] = useState(3);
  const [noise, setNoise] = useState(0.12);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<VelResponse | null>(null);

  const load = useCallback(async (nn: number, deg: number, ns: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/velocities?n=${nn}&degree=${deg}&noise=${ns}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setData((await res.json()) as VelResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "request failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(40, 3, 0.12);
  }, [load]);

  const draw = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    clearCanvas(ctx);

    const lim = 1.2;
    const mapX = (v: number) => ((v + lim) / (2 * lim)) * W;
    const mapY = (v: number) => ((-v + lim) / (2 * lim)) * H;

    // axes
    ctx.strokeStyle = "rgba(148,163,184,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mapX(-lim), mapY(0));
    ctx.lineTo(mapX(lim), mapY(0));
    ctx.moveTo(mapX(0), mapY(-lim));
    ctx.lineTo(mapX(0), mapY(lim));
    ctx.stroke();

    if (!data) return;

    // noisy training observations (the model only sees these)
    for (const p of data.train) {
      ctx.beginPath();
      ctx.arc(mapX(p.vx), mapY(p.vy), 2, 0, 2 * Math.PI);
      ctx.fillStyle = "rgba(100,116,139,0.7)";
      ctx.fill();
    }

    // true signal curve (cyan)
    ctx.beginPath();
    data.test.forEach((p, i) => {
      const x = mapX(p.vx_true);
      const y = mapY(p.vy_true);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    ctx.stroke();

    // model prediction curve (violet)
    ctx.beginPath();
    data.test.forEach((p, i) => {
      const x = mapX(p.vx_pred);
      const y = mapY(p.vy_pred);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [data]);

  useEffect(() => {
    draw();
  }, [draw]);

  const gap = data ? data.metrics.test.rmse - data.metrics.train.rmse : 0;

  return (
    <DemoLayout
      canvas={
        <canvas ref={canvasRef} width={W} height={H} className="w-full rounded-lg" />
      }
      controls={
        <>
          <ControlGroup label={`Training samples: ${n}`}>
            <input
              type="range"
              min={8}
              max={200}
              step={1}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </ControlGroup>

          <ControlGroup label={`Polynomial degree: ${degree}`}>
            <input
              type="range"
              min={1}
              max={9}
              value={degree}
              onChange={(e) => setDegree(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </ControlGroup>

          <ControlGroup label={`Noise: ${noise.toFixed(2)}`}>
            <input
              type="range"
              min={0}
              max={0.5}
              step={0.01}
              value={noise}
              onChange={(e) => setNoise(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </ControlGroup>

          <div className="flex gap-2">
            <SmallButton onClick={() => load(n, degree, noise)}>
              <Shuffle size={14} /> {loading ? "Fitting…" : "Fit model"}
            </SmallButton>
          </div>

          <div className="flex flex-col gap-1 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-cyan-400" /> true signal
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-purple-400" /> model prediction
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-500" /> noisy training data
            </span>
          </div>

          {error ? (
            <div className="font-mono text-xs text-rose-400">error: {error}</div>
          ) : (
            <div className="font-mono text-xs text-slate-400 space-y-1">
              <div>
                train RMSE:{" "}
                <span className="text-cyan-400">{data ? data.metrics.train.rmse.toFixed(4) : "—"}</span>
              </div>
              <div>
                test RMSE:{" "}
                <span className="text-cyan-400">{data ? data.metrics.test.rmse.toFixed(4) : "—"}</span>
              </div>
              <div>
                gap:{" "}
                <span className={gap > 0.1 ? "text-rose-400" : "text-emerald-400"}>
                  {data ? gap.toFixed(4) : "—"}
                </span>
                {gap > 0.1 ? " (overfitting)" : ""}
              </div>
              <div className="text-slate-500">least-squares · live from /api/velocities</div>
            </div>
          )}
        </>
      }
    />
  );
}

/* ---------------------------------------------------------------- */
/* Small UI pieces                                                  */
/* ---------------------------------------------------------------- */

function DemoLayout({
  canvas,
  controls,
}: {
  canvas: React.ReactNode;
  controls: React.ReactNode;
}) {
  return (
    <div className="grid lg:grid-cols-[1fr_240px] gap-6">
      <div className="border border-slate-800 rounded-lg overflow-hidden">{canvas}</div>
      <div className="flex flex-col gap-5">{controls}</div>
    </div>
  );
}

function ControlGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-slate-500 mb-2">{label}</div>
      {children}
    </div>
  );
}

function SmallButton({
  children,
  onClick,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
        active
          ? "bg-cyan-500 text-slate-950"
          : "bg-slate-800 text-slate-200 hover:bg-slate-700"
      }`}
    >
      {children}
    </button>
  );
}
