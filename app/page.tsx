"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TAUNTS = [
  "are you sure?",
  "think again…",
  "not an option",
  "stop trying",
  "it moved. again.",
  "give up already",
  "you can't catch me",
  "seriously?",
  "it's never happening",
];

const MAX_DODGE = 8;

// Deterministic so server and client render identically (no Math.random at render).
const HEARTS = Array.from({ length: 18 }, (_, i) => ({
  left: ((i * 0.6180339887) % 1) * 100,
  dur: 11 + ((i * 7) % 9),
  delay: -((i * 1.37) % 16),
  size: 12 + ((i * 5) % 22),
  peak: 0.16 + ((i * 3) % 5) * 0.06,
  spin: (i % 2 ? 1 : -1) * (20 + ((i * 11) % 50)),
}));

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

export default function Page() {
  const [stage, setStage] = useState<"ask" | "reveal">("ask");

  return stage === "reveal" ? <Reveal /> : <Ask onYes={() => setStage("reveal")} />;
}

/* ============================ ASK ============================ */

function Ask({ onYes }: { onYes: () => void }) {
  const [dodges, setDodges] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);
  const [shaking, setShaking] = useState(false);

  const noRef = useRef<HTMLButtonElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const cursor = useRef({ x: -9999, y: -9999 });

  const dodge = useCallback(() => {
    const el = noRef.current;
    if (!el) return;

    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const pad = 14;
    const maxX = Math.max(pad, window.innerWidth - w - pad);
    const maxY = Math.max(pad, window.innerHeight - h - pad);
    const yes = yesRef.current?.getBoundingClientRect();

    let x = pad;
    let y = pad;

    // Try a handful of spots; keep clear of the YES button and the cursor.
    for (let i = 0; i < 30; i++) {
      x = pad + Math.random() * (maxX - pad);
      y = pad + Math.random() * (maxY - pad);

      const hitsYes =
        yes &&
        x < yes.right + 28 &&
        x + w > yes.left - 28 &&
        y < yes.bottom + 28 &&
        y + h > yes.top - 28;
      if (hitsYes) continue;

      const cx = x + w / 2;
      const cy = y + h / 2;
      if (Math.hypot(cx - cursor.current.x, cy - cursor.current.y) < 170) continue;

      break;
    }

    setNoPos({ x, y });
    setDodges((d) => d + 1);
    setShaking(true);
    window.setTimeout(() => setShaking(false), 360);
  }, []);

  // Proximity escape — fires before the pointer ever reaches the button.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      cursor.current = { x: e.clientX, y: e.clientY };
      const el = noRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
      const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
      if (Math.hypot(dx, dy) < 95) dodge();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [dodge]);

  const noScale = Math.max(0.34, 1 - dodges * 0.07);
  const yesScale = 1 + Math.min(dodges, MAX_DODGE) * 0.075;

  return (
    <main className="relative h-dvh w-screen overflow-hidden font-[family-name:var(--font-outfit)]">
      <Backdrop />

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
        <p
          className="pop-in mb-5 text-xs font-semibold uppercase tracking-[0.42em] text-white/45 sm:text-sm"
          style={{ "--delay": "0.05s" } as React.CSSProperties}
        >
          one question
        </p>

        <h1
          className="pop-in heartbeat-glow gradient-text max-w-[13ch] text-balance font-black leading-[0.92] tracking-tight"
          style={
            {
              fontSize: "clamp(2.6rem, 11vw, 7.5rem)",
              "--delay": "0.15s",
            } as React.CSSProperties
          }
        >
          DO YOU STILL LOVE ME?
        </h1>

        <div className="relative mt-14 flex items-center justify-center gap-5 sm:gap-8">
          <button
            ref={yesRef}
            onClick={onYes}
            className="breathe cursor-pointer rounded-full bg-gradient-to-br from-[#ff2d78] via-[#ff5fa2] to-[#8b5cf6] px-11 py-5 text-2xl font-black tracking-wide text-white transition-transform duration-500 sm:px-14 sm:py-6 sm:text-3xl"
            style={{ scale: yesScale }}
          >
            YES
          </button>

          <button
            ref={noRef}
            onMouseEnter={dodge}
            onPointerDown={(e) => {
              e.preventDefault();
              dodge();
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              dodge();
            }}
            onFocus={dodge}
            onClick={(e) => {
              e.preventDefault();
              dodge();
            }}
            className={`${
              shaking ? "shake" : ""
            } z-20 cursor-not-allowed rounded-full border-2 border-white/25 bg-white/5 px-11 py-5 text-2xl font-black tracking-wide text-white/70 backdrop-blur-sm transition-[scale,left,top] duration-200 ease-out sm:px-14 sm:py-6 sm:text-3xl`}
            style={
              noPos
                ? {
                    position: "fixed",
                    left: noPos.x,
                    top: noPos.y,
                    margin: 0,
                    scale: noScale,
                  }
                : { scale: noScale }
            }
          >
            NO
          </button>
        </div>

        <p
          className="mt-10 h-6 text-base font-medium text-white/50 transition-opacity duration-300 sm:text-lg"
          style={{ opacity: dodges > 0 ? 1 : 0 }}
        >
          {TAUNTS[Math.min(dodges, TAUNTS.length - 1)]}
        </p>
      </div>
    </main>
  );
}

/* ============================ REVEAL ============================ */

function Reveal() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { default: confetti } = await import("canvas-confetti");
      if (cancelled) return;

      const heart = confetti.shapeFromPath({ path: HEART_PATH });
      const colors = ["#ff2d78", "#ff85b3", "#8b5cf6", "#c084fc", "#ffffff"];

      const burst = (originX: number, angle: number) =>
        confetti({
          particleCount: 55,
          spread: 70,
          angle,
          startVelocity: 62,
          scalar: 1.5,
          ticks: 260,
          shapes: [heart, "circle"],
          colors,
          origin: { x: originX, y: 1.05 },
          disableForReducedMotion: true,
        });

      burst(0, 62);
      burst(1, 118);
      window.setTimeout(() => burst(0.5, 90), 260);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted) void v.play();
    setMuted(v.muted);
  };

  return (
    <main className="relative h-dvh w-screen overflow-hidden font-[family-name:var(--font-outfit)]">
      <Backdrop />

      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-4 px-4 py-5 sm:gap-6 sm:py-8">
        <h1
          className="shrink-0 text-center font-black uppercase leading-[0.9] tracking-tight"
          style={{ fontSize: "clamp(2rem, 8.5vw, 5.5rem)" }}
        >
          {/* gradient must live on the same element as `filter`, not an ancestor —
              a filter creates a stacking context that breaks background-clip: text */}
          <span className="block">
            {["TUK", "TUK", "TUK"].map((t, i) => (
              <span key={i}>
                <span
                  className="knock gradient-text"
                  style={{ "--delay": `${i * 0.16}s` } as React.CSSProperties}
                >
                  {t}
                </span>
                {i < 2 && <span className="text-white/40">-</span>}
              </span>
            ))}
          </span>
          <span
            className="pop-in gradient-text mt-1 block"
            style={{ "--delay": "0.35s" } as React.CSSProperties}
          >
            OPEN THE DOOR!
          </span>
        </h1>

        <div
          className="pop-in relative min-h-0 flex-1"
          style={{ "--delay": "0.5s" } as React.CSSProperties}
        >
          <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-br from-[#ff2d78] to-[#8b5cf6] opacity-40 blur-3xl" />
          <video
            ref={videoRef}
            src="/reveal.mp4"
            poster="/reveal-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            className="relative h-full w-auto max-w-full rounded-3xl object-contain shadow-2xl ring-2 ring-white/15"
          />
        </div>

        <button
          onClick={toggleSound}
          className="pop-in shrink-0 cursor-pointer rounded-full border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-bold tracking-wide text-white/85 backdrop-blur-md transition hover:bg-white/20"
          style={{ "--delay": "0.7s" } as React.CSSProperties}
        >
          {muted ? "🔇  TAP FOR SOUND" : "🔊  SOUND ON"}
        </button>
      </div>
    </main>
  );
}

/* ============================ SHARED ============================ */

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="drift-a absolute -left-1/4 top-[-20%] h-[85vh] w-[85vh] rounded-full bg-[#ff2d78] opacity-25 blur-[120px]" />
      <div className="drift-b absolute -right-1/4 bottom-[-20%] h-[85vh] w-[85vh] rounded-full bg-[#8b5cf6] opacity-25 blur-[120px]" />

      {HEARTS.map((h, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className="float-up absolute bottom-[-10vh] fill-[#ff5fa2]"
          style={
            {
              left: `${h.left}%`,
              width: h.size,
              height: h.size,
              "--dur": `${h.dur}s`,
              "--delay": `${h.delay}s`,
              "--peak": h.peak,
              "--spin": `${h.spin}deg`,
            } as React.CSSProperties
          }
        >
          <path d={HEART_PATH} />
        </svg>
      ))}
    </div>
  );
}
