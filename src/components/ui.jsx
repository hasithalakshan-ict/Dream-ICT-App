import { useEffect, useMemo, useRef, useState } from "react";
import { play } from "../lib/sound.js";

export function Background({ particles = true }) {
  const dots = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 3,
        size: 1.5 + Math.random() * 2.5,
        key: i,
      })),
    []
  );
  return (
    <div className="bg" aria-hidden="true">
      <div className="blob" style={{ width: 260, height: 260, background: "#7c3aed", top: -60, right: -80 }} />
      <div className="blob" style={{ width: 220, height: 220, background: "#22d3ee", bottom: 80, left: -90, animationDelay: "-6s" }} />
      {particles && (
        <div className="stars" aria-hidden="true">
          {dots.map((d) => (
            <i key={d.key} style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s` }} />
          ))}
        </div>
      )}
    </div>
  );
}

export function BackButton({ onClick, label = "Back" }) {
  return (
    <button
      className="back"
      aria-label={label}
      onClick={() => {
        play("tap");
        onClick();
      }}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  );
}

export function TopBar({ title, sub, onBack, right, backLabel }) {
  return (
    <div className="topbar">
      {onBack && <BackButton onClick={onBack} label={backLabel} />}
      <div className="grow">
        <div className="title">{title}</div>
        {sub && <div className="sub">{sub}</div>}
      </div>
      {right}
    </div>
  );
}

export function Emoji({ e, size = 32, motion = "bounce", style }) {
  return (
    <span className={motion ? `e-${motion}` : undefined} style={{ fontSize: size, lineHeight: 1, ...style }} role="img" aria-hidden="true">
      {e}
    </span>
  );
}

export function StarsRow({ n, size = 18, animate = false }) {
  return (
    <span className={`stars-row${animate ? " anim" : ""}`} style={{ fontSize: size }} aria-label={`${n} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={`st ${i < n ? "" : "off"}`} style={animate ? { animationDelay: `${0.4 + i * 0.25}s` } : undefined}>
          ⭐
        </span>
      ))}
    </span>
  );
}

export function Bar({ value }) {
  return (
    <div className="bar">
      <span style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }} />
    </div>
  );
}

export function Modal({ children, onClose }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
}

export function Switch({ on, onChange, label }) {
  return (
    <button className="set-row" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span>{label}</span>
      <span className={`switch${on ? " on" : ""}`} />
    </button>
  );
}

export function useToast() {
  const [msg, setMsg] = useState(null);
  const t = useRef();
  const show = (m, ms = 2200) => {
    setMsg(m);
    clearTimeout(t.current);
    t.current = setTimeout(() => setMsg(null), ms);
  };
  useEffect(() => () => clearTimeout(t.current), []);
  return [msg ? <div className="toast" role="status"><span>{msg}</span></div> : null, show];
}

export function CountUp({ to, ms = 1200, suffix = "" }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return (
    <>
      {v}
      {suffix}
    </>
  );
}

export function Ring({ value, size = 210, stroke = 15, colors = ["#22c55e", "#22d3ee"], children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setShown(value), 80);
    return () => clearTimeout(t);
  }, [value]);
  const id = useMemo(() => "g" + Math.random().toString(36).slice(2), []);
  return (
    <>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            {colors.map((col, i) => (
              <stop key={i} offset={`${(i / Math.max(1, colors.length - 1)) * 100}%`} stopColor={col} />
            ))}
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown)}
          style={{ transition: "stroke-dashoffset 1.3s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      {children}
    </>
  );
}

/** Emoji + paper confetti burst drawn on a canvas. Re-fires whenever `trigger` changes. */
export function Confetti({ trigger, emojis = ["⭐", "🎉"], pieces = 110 }) {
  const ref = useRef();
  useEffect(() => {
    if (trigger == null) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
    const colors = ["#ffc83d", "#22d3ee", "#f472b6", "#34d399", "#a78bfa", "#ff8a3d", "#ffffff"];
    const parts = Array.from({ length: pieces }, (_, i) => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const speed = 7 + Math.random() * 9;
      return {
        x: W / 2 + (Math.random() - 0.5) * 60,
        y: H * 0.42,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        color: colors[i % colors.length],
        emoji: i % 6 === 0 ? emojis[i % emojis.length] : null,
      };
    });
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      const fade = Math.max(0, Math.min(1, 3.2 - t));
      for (const p of parts) {
        p.vy += 0.28;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (p.y > H + 40) continue;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        if (p.emoji) {
          ctx.font = "24px sans-serif";
          ctx.fillText(p.emoji, -12, 8);
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }
      if (t < 3.3) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [trigger]); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={ref} className="confetti" style={{ width: "100%", height: "100%" }} aria-hidden="true" />;
}

export function YouTubeIcon({ className = "yt-icon" }) {
  return (
    <svg className={className} viewBox="0 0 68 48" aria-hidden="true">
      <path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.3 34 .3 34 .3s-21.2 0-26.5 1.4a8.5 8.5 0 0 0-6 6C.1 13 .1 24 .1 24s0 11 1.4 16.3a8.5 8.5 0 0 0 6 6C12.8 47.7 34 47.7 34 47.7s21.2 0 26.5-1.4a8.5 8.5 0 0 0 6-6C67.9 35 67.9 24 67.9 24s0-11-1.4-16.3z" fill="#f00" />
      <path d="M45 24 27 14v20" fill="#fff" />
    </svg>
  );
}
