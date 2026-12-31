const W = 360; // takrorlanadigan bo'lak kengligi
const BOLAKLAR = 12; // 4320px gacha ekranlar uchun

// Har safar bir xil chiqadigan "tasodifiy" son (0..1)
const rnd = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

// Archa shoxlari: har bir shoxda ikki tomonga ignalar
const RANGLAR = ["#05270f", "#0a3f1a", "#125a25", "#1d7a31", "#3c9a3d", "#8cc56a"];
const ignalar = RANGLAR.map(() => "");
let novdalar = ""; // jigarrang novdalar
for (let b = 0; b < 80; b++) {
  const bx = (b % 20) * 18 + rnd(b) * 12;
  const by = -10 + Math.floor(b / 20) * 8;
  const burchak = 0.25 + rnd(b + 7) * 2.6; // pastga va yon tomonga
  const uzunlik = 30 + rnd(b + 13) * 32;
  novdalar += `M${bx} ${by}l${Math.cos(burchak) * uzunlik} ${Math.sin(burchak) * uzunlik}`;
  for (let t = 0; t < uzunlik; t += 3) {
    const x = bx + Math.cos(burchak) * t;
    const y = by + Math.sin(burchak) * t;
    for (const tomon of [-1, 1]) {
      const a = burchak + tomon * (0.6 + rnd(b + t) * 0.4);
      const l = 10 + rnd(b * t + tomon) * 8;
      // orqa shoxlar to'qroq, oldingilari yorug'roq
      const r = Math.min(5, Math.floor(b / 20) + Math.floor(rnd(b * 31 + t + tomon) * 2.6));
      ignalar[r] += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
    }
  }
}

// x joyi, ip uzunligi, radius, turi
const SHARLAR = [
  { x: 25, ip: 62, r: 22, tur: "yolyol" },
  { x: 82, ip: 24, r: 17, tur: "oltin" },
  { x: 170, ip: 42, r: 21, tur: "qizil" },
  { x: 242, ip: 18, r: 17, tur: "yolyol" },
  { x: 300, ip: 76, r: 18, tur: "oltin" },
];

const CHIROQLAR = [
  [48, 45], [58, 68], [112, 20], [132, 36], [208, 55], [222, 30], [270, 48], [338, 28], [350, 52],
];

// Rang korreksiyasi: shu yerdan sozlanadi
const RANG_KORREKSIYASI = "contrast(1.12) saturate(1.18) brightness(1.03) sepia(0.08)";

export default function YangiYilLenta() {
  return (
    <div style={{ position: "relative", filter: RANG_KORREKSIYASI }}>
      {/* HDRI uslubidagi oqshom osmoni, pastga qarab yo'qoladi */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: [
            "radial-gradient(ellipse 30% 90% at 75% 95%, rgba(255,214,150,.95), rgba(255,140,90,.45) 40%, transparent 75%)",
            "radial-gradient(ellipse 45% 40% at 25% 70%, rgba(255,255,255,.35), transparent 70%)",
            "radial-gradient(1.5px 1.5px at 20px 18px, #fff, transparent)",
            "radial-gradient(1px 1px at 90px 52px, #fff, transparent)",
            "linear-gradient(#071433 0%, #1d3f7a 40%, #6f8fc4 70%, #f2b99a 100%)",
          ].join(","),
          backgroundSize: "100% 100%, 100% 100%, 130px 90px, 170px 110px, 100% 100%",
          maskImage: "linear-gradient(#000 60%, transparent)",
          WebkitMaskImage: "linear-gradient(#000 60%, transparent)",
        }}
      />
    <svg width="100%" height="140" aria-hidden="true" style={{ display: "block", position: "relative" }}>
      <style>{`
        .tebranish { animation: tebran 2.6s ease-in-out infinite alternate; }
        .chiroq { animation: yonish 1.3s ease-in-out infinite alternate; }
        @keyframes tebran { from { transform: rotate(-11deg) } to { transform: rotate(11deg) } }
        @keyframes yonish { from { opacity: .35 } to { opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .tebranish, .chiroq { animation: none } }
      `}</style>
      <defs>
        <radialGradient id="sh-qizil" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ff9a9a" />
          <stop offset=".4" stopColor="#d8121f" />
          <stop offset="1" stopColor="#5e0008" />
        </radialGradient>
        <radialGradient id="sh-oltin" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff6b0" />
          <stop offset=".45" stopColor="#e3ad10" />
          <stop offset="1" stopColor="#6b4300" />
        </radialGradient>
        {/* yo'l-yo'l sharning chiziqlari va hajm soyasi */}
        <pattern id="chiziq" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="10" height="10" fill="#fff" />
          <rect width="5" height="10" fill="#d8121f" />
        </pattern>
        {/* ambient occlusion: markazda to'q, chetga qarab yo'qoladi */}
        <radialGradient id="ao">
          <stop offset="0" stopColor="#000" stopOpacity=".65" />
          <stop offset=".6" stopColor="#000" stopOpacity=".35" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="qalpoq">
          <stop offset="0" stopColor="#6b4a0a" />
          <stop offset=".35" stopColor="#fff0a8" />
          <stop offset="1" stopColor="#8a6210" />
        </linearGradient>
        <radialGradient id="hajm" cx="35%" cy="30%" r="75%">
          <stop offset=".35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </radialGradient>
        {/* subsurface scattering taqlidi */}
        <radialGradient id="sss-igna">
          <stop offset="0" stopColor="#d9ff6a" stopOpacity=".75" />
          <stop offset=".5" stopColor="#6fbf2a" stopOpacity=".35" />
          <stop offset="1" stopColor="#2e7d1f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sss-shar" cx="65%" cy="75%" r="55%">
          <stop offset="0" stopColor="#ffb45e" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff5a2a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nur">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".3" stopColor="#fff3a0" />
          <stop offset="1" stopColor="#ffd83d" stopOpacity="0" />
        </radialGradient>
        <filter id="yumshoq" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="xira" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <g id="shoxlar" strokeWidth="1.2" strokeLinecap="round" fill="none">
          <path d={novdalar} stroke="#4a2f16" strokeWidth="2.2" />
          {ignalar.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={RANGLAR[i]} />
              {/* shox qatlamlari orasidagi chuqurlik */}
              {(i === 1 || i === 3) &&
                Array.from({ length: 9 }, (_, k) => (
                  <ellipse key={k} cx={k * 42 + i * 9} cy={14 + i * 4} rx="24" ry="14" fill="url(#ao)" stroke="none" />
                ))}
            </g>
          ))}
        </g>
      </defs>

      <g style={{ filter: "drop-shadow(0 3px 3px rgba(0,0,0,.25)) drop-shadow(0 12px 14px rgba(0,0,0,.3))" }}>
        {Array.from({ length: BOLAKLAR }, (_, n) => (
          <use key={n} href="#shoxlar" x={n * W} />
        ))}
      </g>

      {Array.from({ length: BOLAKLAR }, (_, n) => (
        <g key={n} transform={`translate(${n * W} 0)`}>
          {SHARLAR.map(({ x, ip, r, tur }, i) => (
            <g key={x} transform={`translate(${x} 10)`}>
              {/* motion blur: asosiy shardan biroz kechikib yuradigan xira nusxalar */}
              {[0.24, 0.16, 0.08].map((kech) => (
                <g key={kech} className="tebranish" style={{ animationDelay: `${-(i + n) * 0.6 + kech}s` }}>
                  <circle
                    cy={ip + r + 3}
                    r={r}
                    fill={tur === "oltin" ? "#e3ad10" : "#d8121f"}
                    opacity={0.22 - kech * 0.6}
                    filter="url(#xira)"
                  />
                </g>
              ))}
              <g className="tebranish" style={{ animationDelay: `${-(i + n) * 0.6}s` }}>
                <line y2={ip} stroke="#c99a2e" strokeWidth="1.5" />
                <circle cy={ip - 2} r="3" fill="none" stroke="#c99a2e" strokeWidth="1.5" />
                <rect x="-6" y={ip} width="12" height="8" rx="2" fill="url(#qalpoq)" />
                <g transform={`translate(0 ${ip + r + 3})`}>
                  {/* yorug'lik tepadan chapdan: yumshoq soya o'ngga pastga tushadi */}
                  <circle cx={r * 0.35} cy={r * 0.5} r={r * 0.95} fill="#000" opacity=".35" filter="url(#yumshoq)" />
                  {/* sharning orqasidagi shoxlarga tushgan soya */}
                  <circle cx={r * 0.12} cy={r * 0.2} r={r * 1.55} fill="url(#ao)" />
                  <circle r={r} fill={tur === "yolyol" ? "url(#chiziq)" : `url(#sh-${tur})`} />
                  {tur === "yolyol" && <circle r={r} fill="url(#hajm)" />}
                  {/* shar ichida sochilgan iliq nur */}
                  <circle r={r * 0.96} fill="url(#sss-shar)" style={{ mixBlendMode: "screen" }} />
                  {/* sharda osmon aksi */}
                  <path d={`M${-r * 0.85} 0Q0 ${-r * 0.3} ${r * 0.85} 0`} stroke="#9cc4ff" strokeWidth={r * 0.12} fill="none" opacity=".4" />
                  {/* qalpoqcha ostidagi soya */}
                  <ellipse cy={-r * 0.86} rx={r * 0.55} ry={r * 0.3} fill="url(#ao)" />
                  {/* pastdan qaytgan nur */}
                  <path
                    d={`M${-r * 0.7} ${r * 0.45}Q0 ${r * 1.02} ${r * 0.7} ${r * 0.45}`}
                    stroke="#fff"
                    strokeWidth={r * 0.09}
                    strokeLinecap="round"
                    fill="none"
                    opacity=".35"
                  />
                  <circle cx={-r * 0.42} cy={-r * 0.45} r={r * 0.08} fill="#fff" />
                  <ellipse
                    cx={-r * 0.38}
                    cy={-r * 0.42}
                    rx={r * 0.28}
                    ry={r * 0.17}
                    fill="#fff"
                    opacity=".75"
                    transform={`rotate(-35 ${-r * 0.38} ${-r * 0.42})`}
                  />
                </g>
              </g>
            </g>
          ))}
          {/* chiroq yaqinidagi ignalar ichidan yorishadi */}
          {CHIROQLAR.map(([cx, cy], i) => (
            <circle
              key={i}
              className="chiroq"
              style={{ animationDelay: `${-i * 0.35}s`, mixBlendMode: "soft-light" }}
              cx={cx}
              cy={cy}
              r="30"
              fill="url(#sss-igna)"
            />
          ))}
          <path
            d="M0 30Q50 80 120 25T220 40T360 30"
            stroke="#12301a"
            strokeWidth="1.3"
            fill="none"
          />
          {CHIROQLAR.map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="3" ry="4.5" fill="#fffbe0" />
          ))}
          {CHIROQLAR.map(([cx, cy], i) => (
            <circle
              key={i}
              className="chiroq"
              style={{ animationDelay: `${-i * 0.35}s` }}
              cx={cx}
              cy={cy}
              r="15"
              fill="url(#nur)"
              filter="url(#xira)"
            />
          ))}
        </g>
      ))}
    </svg>
    </div>
  );
}