import { useEffect } from "react";
import { useNav } from "../App.jsx";
import { getProfile } from "../lib/store.js";
import { preloadAll } from "../lib/questions.js";
import { Bar } from "../components/ui.jsx";
import { BRAND } from "../components/brand.jsx";

export default function Splash({ s }) {
  const nav = useNav();
  useEffect(() => {
    const p = getProfile();
    if (p.medium) preloadAll(p.medium);
    const t = setTimeout(() => {
      nav.navigate(p.name ? "medium" : "name", {}, { reset: true });
    }, 3000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="screen splash">
      <div className="logo-wrap">
        <div className="halo" />
        <div className="ring" />
        <img className="icon" src="/img/splash.png" alt="Dream ICT" />
      </div>
      <div className="slogan">
        <img src="/img/logo.png" alt={BRAND.slogan} />
      </div>
      <h1 className="mt16" style={{ fontSize: 34, animation: "slideUp .7s .8s both" }}>
        Dream <span style={{ color: "var(--gold)" }}>ICT</span>
      </h1>
      <div className="tag">{s.tagline}</div>
      <div className="loader">
        <Bar value={0} />
      </div>
      <div className="by">by {BRAND.teacher} · {BRAND.youtubeHandle}</div>
    </div>
  );
}
