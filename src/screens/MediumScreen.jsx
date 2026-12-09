import { useNav } from "../App.jsx";
import { update, useProfile } from "../lib/store.js";
import { play } from "../lib/sound.js";
import { preloadAll } from "../lib/questions.js";
import { Emoji, TopBar } from "../components/ui.jsx";

function Card({ m, big, title, sub, colors, siTitle, delay, selected, onPick }) {
  return (
    <button
      className={`medium-card press slide-up${selected ? " sel" : ""}`}
      style={{ background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`, animationDelay: `${delay}ms` }}
      onClick={() => onPick(m)}
    >
      <span className="big" style={{ fontFamily: siTitle ? "'Noto Sinhala'" : undefined }}>{big}</span>
      <span className="grow">
        <span className="head" style={{ display: "block", fontSize: 23 }}>{title}</span>
        <span style={{ opacity: 0.88 }}>{sub}</span>
      </span>
      <span style={{ fontSize: 26 }}>{selected ? "✅" : "➡️"}</span>
    </button>
  );
}

export default function MediumScreen({ fromSettings }) {
  const nav = useNav();
  const p = useProfile();

  const choose = (m) => {
    update({ medium: m });
    play("coin");
    preloadAll(m);
    if (fromSettings) nav.back();
    else nav.navigate("main", {}, { reset: true });
  };

  const goBack = () => {
    if (fromSettings) nav.back();
    else nav.navigate("name", {}, { reset: true });
  };

  return (
    <div className="screen">
      <TopBar title="Choose medium · මාධ්‍යය" sub={p.name ? `Hi ${p.name}! 👋` : null} onBack={goBack} />
      <div className="scroll col" style={{ justifyContent: "center" }}>
        <div className="center">
          <Emoji e="🌏" size={72} motion="float" />
          <h2 className="mt12" style={{ fontSize: 25 }}>Which medium do you learn in?</h2>
          <div className="dim" style={{ fontWeight: 700, marginTop: 4 }}>ඔබ ඉගෙන ගන්නේ කුමන මාධ්‍යයෙන්ද?</div>
        </div>
        <div className="col gap16 mt24">
          <Card selected={p.medium === "si"} onPick={choose} m="si" big="අ" siTitle title="සිංහල මාධ්‍යය" sub="Sinhala Medium" colors={["#ff6b6b", "#e11d48"]} delay={0} />
          <Card selected={p.medium === "en"} onPick={choose} m="en" big="Aa" title="English Medium" sub="ඉංග්‍රීසි මාධ්‍යය" colors={["#38bdf8", "#4f46e5"]} delay={120} />
        </div>
      </div>
    </div>
  );
}
