import type { CSSProperties } from "react";

// Har safar bir xil chiqadigan "tasodifiy" son (0..1)
const rnd = (n: number) => {
  const s = Math.sin(n * 91.7) * 43758.5453;
  return s - Math.floor(s);
};

// 10 xil shakl: har biri bitta shox, 6 marta aylantiriladi
const SHAKLLAR = [
  "M0 0V-10M0 -4l-3 -3M0 -4l3 -3M0 -7l-2 -2M0 -7l2 -2", // archa shoxli
  "M0 0V-10M-3 -10H3", // uchi to'g'ri chiziqli
  "M0 0V-7M0 -7l-2 -2l2 -2l2 2z", // uchi rombli
  "M0 0V-10M0 -5L-4.3 -7.5M0 -5L4.3 -7.5", // keng ayrili
  "M0 -10L8.7 -5M0 0V-10", // olti burchak to'rli
  "M0 0V-9M-1 -10a1 1 0 1 0 2 0a1 1 0 1 0 -2 0", // uchi dumaloq
  "M0 0L-3 -5L0 -11L3 -5z", // yulduzsimon barg
  "M0 0V-11M-2 -3H2M-3 -6H3M-2 -9H2", // pog'onali
  "M0 -4L3.5 -2M0 -4V-11M0 -11l-3 3M0 -11l3 3", // markazi olti burchak, uchi o'qli
  "M0 0V-6M0 -6C-5 -7 -3 -12 0 -9C3 -12 5 -7 0 -6", // uchi yurakchali
];

const PARCHALAR = Array.from({ length: 70 }, (_, i) => {
  const chuqurlik = rnd(i + 1); // 0 = uzoq, 1 = yaqin
  return {
    chap: rnd(i + 2) * 100,
    olcham: 10 + chuqurlik * 16,
    vaqt: 18 - chuqurlik * 10 + rnd(i + 3) * 3,
    kechikish: -rnd(i + 4) * 20,
    siljish: (rnd(i + 5) - 0.5) * 160,
    shaffoflik: 0.8 + chuqurlik * 0.2,
  };
});

export default function Qor() {
  return (
    <div
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 40 }}
    >
      <style>{`
        .qor { position: absolute; top: -30px; animation: yogish linear infinite; }
        .qor svg { display: block; animation: aylanish linear infinite; }
        @keyframes yogish { to { transform: translate(var(--siljish), calc(100vh + 60px)) } }
        @keyframes aylanish { to { transform: rotate(360deg) } }
        @media (prefers-reduced-motion: reduce) { .qor { display: none } }
      `}</style>
      {PARCHALAR.map((p, i) => (
        <span
          key={i}
          className="qor"
          style={
            {
              left: `${p.chap}%`,
              opacity: p.shaffoflik,
              filter: "drop-shadow(0 0 1px rgba(40,90,180,.9))",
              animationDuration: `${p.vaqt}s`,
              animationDelay: `${p.kechikish}s`,
              "--siljish": `${p.siljish}px`,
            } as CSSProperties
          }
        >
          <svg width={p.olcham} height={p.olcham} viewBox="-12 -12 24 24" style={{ animationDuration: `${p.vaqt}s` }}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path
                key={a}
                d={SHAKLLAR[i % SHAKLLAR.length]}
                transform={`rotate(${a})`}
                fill="none"
                stroke="#fff"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        </span>
      ))}
    </div>
  );
}