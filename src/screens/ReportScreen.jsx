import { useEffect, useRef, useState } from "react";
import { useNav } from "../App.jsx";
import { useProfile } from "../lib/store.js";
import { formatTime } from "../lib/game.js";
import { buildReportPdf, canShareFile, downloadFile } from "../lib/report.js";
import { play } from "../lib/sound.js";
import { Emoji, StarsRow, TopBar, useToast } from "../components/ui.jsx";

export default function ReportScreen({ s }) {
  const nav = useNav();
  const p = useProfile();
  const r = nav.shared.result;
  const [busy, setBusy] = useState(false);
  const [toast, showToast] = useToast();
  const pdfRef = useRef(null);

  useEffect(() => {
    if (!r) nav.navigate("main", {}, { reset: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return null;

  const wrongItems = r.items.filter((it) => !it.isCorrect);
  const summaryText = () => {
    const lines = [
      s.shareText(p.name, `${s.gradeLabel(r.grade)} ${s.lessonN(r.lessonNumber)} – ${r.lessonTitle}`, r.percent),
      `✅ ${r.correctCount}  ❌ ${r.wrongCount}  ⏭️ ${r.skippedCount}  ⏱️ ${formatTime(r.totalTimeSec)}  ${"⭐".repeat(r.stars)}`,
      `Dream ICT · ${location.origin}`,
    ];
    return lines.join("\n");
  };

  const getPdf = async () => {
    if (pdfRef.current) return pdfRef.current;
    setBusy(true);
    try {
      pdfRef.current = await buildReportPdf(r, s, p.name);
      return pdfRef.current;
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    play("tap");
    try {
      const f = await getPdf();
      downloadFile(f);
      play("coin");
      showToast(s.saved);
    } catch (e) {
      console.error(e);
      showToast(s.saveFailed);
    }
  };

  const share = async (target) => {
    play("tap");
    let file;
    try {
      file = await getPdf();
    } catch (e) {
      console.error(e);
      showToast(s.saveFailed);
      return;
    }
    const text = summaryText();
    if (canShareFile(file)) {
      try {
        await navigator.share({ files: [file], title: s.reportTitle, text });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return; // user closed the share sheet
      }
    }
    // Desktop / no file sharing: save the PDF, then open the app with the summary text.
    downloadFile(file);
    if (target === "wa") window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    else if (target === "tg")
      window.open(`https://t.me/share/url?url=${encodeURIComponent(location.origin)}&text=${encodeURIComponent(text)}`, "_blank", "noopener");
    else if (navigator.share) navigator.share({ title: s.reportTitle, text }).catch(() => {});
    showToast(s.saved);
  };

  return (
    <div className="screen">
      <TopBar title={s.reportTitle} sub={`${s.gradeLabel(r.grade)} · ${s.lessonN(r.lessonNumber)} · ${r.lessonTitle}`} onBack={nav.back} backLabel={s.back} />
      <div className="scroll">
        <div className="card slide-up">
          <div className="row">
            <img src="/img/logo.png" alt="" style={{ height: 40, background: "#fff", borderRadius: 10, padding: "3px 6px" }} />
            <div className="grow">
              <div className="small dim">{s.student}</div>
              <div className="head" style={{ fontSize: 19 }}>{p.name}</div>
            </div>
            <div className="center">
              <div className="head" style={{ fontSize: 34, color: r.percent >= 75 ? "#4ade80" : r.percent >= 50 ? "var(--gold)" : "var(--red)" }}>{r.percent}%</div>
              <StarsRow n={r.stars} size={14} />
            </div>
          </div>
          <div className="stats">
            <div className="stat"><b>✅ {r.correctCount}</b><span>{s.correct}</span></div>
            <div className="stat"><b>❌ {r.wrongCount}</b><span>{s.wrong}</span></div>
            <div className="stat"><b>⏭️ {r.skippedCount}</b><span>{s.skipped}</span></div>
          </div>
          <div className="mt12 small" style={{ background: "rgba(255,200,61,.14)", border: "1px solid rgba(255,200,61,.4)", borderRadius: 14, padding: "10px 12px" }}>
            <b>💡 {s.teacherNote}:</b> {s.weakAdvice(r.wrongCount + r.skippedCount)}
          </div>
        </div>

        <div className="card mt12">
          <div className="share-row">
            <button className="btn gold sm" onClick={save} disabled={busy}>📥 {s.savePdf}</button>
            <button className="btn sm" onClick={() => share("more")} disabled={busy}>📤 {s.shareMore}</button>
            <button className="btn sm wa" onClick={() => share("wa")} disabled={busy}>💬 {s.shareWhatsApp}</button>
            <button className="btn sm tg" onClick={() => share("tg")} disabled={busy}>✈️ {s.shareTelegram}</button>
          </div>
          <div className="small faint mt8 center">{busy ? `⏳ ${s.making}` : s.shareTip}</div>
        </div>

        <h3 className="mt24">🔍 {s.whatWentWrong}</h3>
        {wrongItems.length === 0 && (
          <div className="card mt12 center">
            <Emoji e="🏆" size={50} motion="bounce" />
            <p style={{ fontWeight: 800 }}>{s.allCorrectMsg}</p>
          </div>
        )}
        {wrongItems.map((it) => (
          <div key={it.q.id} className="card rq">
            <div style={{ fontWeight: 800 }}>
              {r.items.indexOf(it) + 1}. {it.q.text}
            </div>
            <div className="yours">
              {it.selected == null ? "⏭️" : "❌"} {s.yourAnswer} <b>{it.selected == null ? s.notAnswered : it.options[it.selected]}</b>
            </div>
            <div className="right">✅ {s.correctAnswerIs} <b>{it.q.correct}</b></div>
            <div className="why">💡 {it.q.explanation}</div>
          </div>
        ))}
        <div className="small faint center mt16">{s.reportFooter}</div>
      </div>
      {toast}
    </div>
  );
}
