import { useState } from "react";
import { useNav } from "../App.jsx";
import { resetProgress, update, useProfile } from "../lib/store.js";
import { play, syncMusic } from "../lib/sound.js";
import { Modal, Switch, TopBar } from "../components/ui.jsx";
import { BRAND, YouTubeCard } from "../components/brand.jsx";

export default function TeacherTab({ s, onBack, botOn }) {
  const nav = useNav();
  const p = useProfile();
  const [confirm, setConfirm] = useState(false);

  return (
    <>
      <TopBar title={`👨‍🏫 ${s.teacherTitle}`} onBack={onBack} backLabel={s.back} />
      <div className="scroll">
        <div className="teacher-card slide-up">
          <div className="tc-photo">
            <img src="/img/teacher_portrait.jpg" alt={BRAND.teacher} />
          </div>
          <div className="tc-info">
            <h2>{BRAND.teacher}</h2>
            <div className="head" style={{ fontSize: 17, color: "var(--gold)" }}>{BRAND.teacherSi}</div>
            <div className="row mt8" style={{ gap: 8 }}>
              <img src="/img/logo.png" alt={BRAND.slogan} style={{ height: 28, background: "#fff", borderRadius: 8, padding: "2px 6px" }} />
            </div>
          </div>
          <div className="tc-tag">{BRAND.tagline}</div>
        </div>

        <div className="card mt12">
          <h3>🎓 {s.qualifications}</h3>
          {BRAND.qualifications.map(([e, q]) => (
            <div key={q} className="qual">
              <span>{e}</span>
              <span>{q}</span>
            </div>
          ))}
        </div>

        <div className="card mt12">
          <h3>📍 {s.ourClasses}</h3>
          <div className="class-chips">
            {BRAND.classes.map(([e, si, en]) => (
              <div key={si} className="class-chip">
                <span style={{ fontSize: 22 }}>{e}</span>
                <span>
                  <b>{si}</b>
                  {p.medium !== "si" && <span className="small faint" style={{ display: "block" }}>{en}</span>}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card mt12">
          <h3>🎯 {s.ourProgram}</h3>
          <ul className="program">
            {BRAND.program.map(([si, en]) => (
              <li key={si}>
                <span className="dot">⭕</span>
                <span>
                  {p.medium === "si" ? si : en}
                  {p.medium !== "si" && <span className="small faint" style={{ display: "block" }}>{si}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card mt12">
          <h3>📞 {s.contactUs}</h3>
          <div className="contact-row mt8">
            {BRAND.phones.map((ph) => (
              <a key={ph} className="btn sm green" href={`tel:${ph}`} onClick={() => play("tap")}>
                📞 {ph.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}
              </a>
            ))}
          </div>
          <a
            className="btn sm block mt8 wa"
            href={`https://wa.me/${BRAND.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => play("tap")}
          >
            💬 {s.promoCta}
          </a>
        </div>

        <YouTubeCard s={s} />
        <a className="card row mt12 press" href={BRAND.website} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
          <span style={{ fontSize: 26 }}>🌐</span>
          <span className="grow" style={{ fontWeight: 800 }}>hasithalakshan.com</span>
          <span>↗</span>
        </a>

        <div className="card mt12">
          <h3>⚙️ {s.settings}</h3>
          <Switch on={p.soundOn} label={`🔊 ${s.sound}`} onChange={(v) => update({ soundOn: v })} />
          <Switch
            on={p.musicOn}
            label={`🎵 ${s.music}`}
            onChange={(v) => {
              update({ musicOn: v });
              syncMusic();
            }}
          />
          <button className="set-row" onClick={() => { play("tap"); nav.navigate("medium", { fromSettings: true }); }}>
            🌏 {s.changeMedium} <span className="faint" style={{ marginLeft: "auto" }}>{p.medium === "si" ? "සිංහල" : "English"} ›</span>
          </button>
          <button className="set-row" onClick={() => { play("tap"); nav.navigate("name", { fromSettings: true }); }}>
            ✏️ {s.changeName} <span className="faint" style={{ marginLeft: "auto" }}>{p.name} ›</span>
          </button>
          <button className="set-row" style={{ color: "#ffb4c1" }} onClick={() => setConfirm(true)}>
            🗑️ {s.resetProgress}
          </button>
        </div>

        <div className="card mt12">
          <h3>ℹ️ {s.aboutApp}</h3>
          <p className="dim" style={{ marginBottom: 0 }}>{s.aboutAppBody}</p>
        </div>
        <div className="card mt12">
          <h3>🔒 {s.privacy}</h3>
          <p className="dim" style={{ marginBottom: 0 }}>{s.privacyBody}{botOn ? s.privacyBot : ""}</p>
        </div>
        <div className="small faint center mt16">Dream ICT v1.1 · © {new Date().getFullYear()} {BRAND.teacher}</div>
      </div>

      {confirm && (
        <Modal onClose={() => setConfirm(false)}>
          <h2>{s.resetProgress}?</h2>
          <p className="dim">{s.resetConfirm}</p>
          <div className="row">
            <button className="btn ghost sm grow" onClick={() => setConfirm(false)}>{s.no}</button>
            <button
              className="btn red sm grow"
              onClick={() => {
                resetProgress();
                setConfirm(false);
                play("wrong");
              }}
            >
              {s.yes}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
