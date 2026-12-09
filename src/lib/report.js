// Builds the quiz report as a real A4 PDF.
// The pages are laid out as HTML first (so Sinhala text and emoji render correctly),
// then each page is captured with html2canvas and placed into a jsPDF document.
import { formatTime } from "./game.js";

const PAGE_W = 794; // A4 at 96 dpi
const PAGE_H = 1123;

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function blocks(result, s, studentName) {
  const r = result;
  const wrongItems = r.items.filter((it) => !it.isCorrect);
  const date = new Date(r.finishedAt).toLocaleString(r.medium === "si" ? "si-LK" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const out = [];
  out.push(`
    <div class="rp-head">
      <img src="/img/logo.png" alt="" class="rp-logo"/>
      <div>
        <div class="rp-title">${esc(s.reportTitle)}</div>
        <div class="rp-sub">${esc(s.gradeLabel(r.grade))} · ${esc(s.lessonN(r.lessonNumber))} · ${esc(r.lessonTitle)}</div>
      </div>
    </div>
    <div class="rp-meta"><span><b>${esc(s.student)}:</b> ${esc(studentName)}</span><span><b>${esc(s.date)}:</b> ${esc(date)}</span></div>`);
  out.push(`
    <div class="rp-summary">
      <div class="rp-score" style="--c:${r.percent >= 75 ? "#16a34a" : r.percent >= 50 ? "#f59e0b" : "#ef4444"}">${r.percent}%<small>${esc(s.scoreLine(r.correctCount, r.total))}</small></div>
      <div class="rp-grid">
        <div><b>${r.correctCount}</b><span>✅ ${esc(s.correct)}</span></div>
        <div><b>${r.wrongCount}</b><span>❌ ${esc(s.wrong)}</span></div>
        <div><b>${r.skippedCount}</b><span>⏭️ ${esc(s.skipped)}</span></div>
        <div><b>${formatTime(r.totalTimeSec)}</b><span>⏱️ ${esc(s.timeTaken)}</span></div>
        <div><b>${"⭐".repeat(r.stars) || "–"}</b><span>${esc(s.stars)}</span></div>
        <div><b>+${r.xpEarned}</b><span>✨ XP</span></div>
      </div>
    </div>
    <div class="rp-tip"><b>💡 ${esc(s.teacherNote)}:</b> ${esc(s.weakAdvice(r.wrongCount + r.skippedCount))}</div>
    <h2 class="rp-h2">${esc(s.whatWentWrong)}</h2>`);
  if (wrongItems.length === 0) out.push(`<div class="rp-all">${esc(s.allCorrectMsg)}</div>`);
  wrongItems.forEach((it) => {
    const qNo = r.items.indexOf(it) + 1;
    const yours = it.selected == null ? s.notAnswered : it.options[it.selected];
    out.push(`
      <div class="rp-q">
        <div class="rp-qt"><span class="rp-n">${qNo}</span>${esc(it.q.text)}</div>
        <div class="rp-wrong">${it.selected == null ? "⏭️" : "❌"} ${esc(s.yourAnswer)} <b>${esc(yours)}</b></div>
        <div class="rp-right">✅ ${esc(s.correctAnswerIs)} <b>${esc(it.q.correct)}</b></div>
        <div class="rp-why">💡 ${esc(it.q.explanation)}</div>
      </div>`);
  });
  return out;
}

const CSS = `
.rp-page{width:${PAGE_W}px;height:${PAGE_H}px;background:#fff;color:#1e293b;padding:44px 48px 70px;box-sizing:border-box;position:relative;overflow:hidden;
  font-family:'Nunito','Noto Sinhala',sans-serif;font-size:15px;line-height:1.5}
.rp-page *{box-sizing:border-box}
.rp-head{display:flex;align-items:center;gap:18px;padding:16px 20px;border-radius:18px;background:linear-gradient(120deg,#0b2d8c,#7c3aed);color:#fff}
.rp-logo{height:54px;background:#fff;border-radius:10px;padding:4px 8px}
.rp-title{font-family:'Baloo 2','Noto Sinhala',sans-serif;font-size:26px;font-weight:800;line-height:1.2}
.rp-sub{opacity:.9;font-size:14px}
.rp-meta{display:flex;justify-content:space-between;margin:12px 4px 16px;font-size:14px;color:#475569}
.rp-summary{display:flex;gap:18px;align-items:stretch}
.rp-score{width:170px;border-radius:18px;border:3px solid var(--c);color:var(--c);display:flex;flex-direction:column;align-items:center;justify-content:center;
  font-family:'Baloo 2',sans-serif;font-size:48px;font-weight:800;line-height:1}
.rp-score small{font-family:'Nunito','Noto Sinhala',sans-serif;font-size:13px;color:#475569;font-weight:700;margin-top:6px}
.rp-grid{flex:1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.rp-grid div{background:#f1f5f9;border-radius:14px;padding:10px 12px;display:flex;flex-direction:column}
.rp-grid b{font-size:20px;color:#0f172a}.rp-grid span{font-size:12.5px;color:#64748b}
.rp-tip{margin-top:16px;background:#fff7e6;border:1px solid #fcd34d;border-radius:14px;padding:12px 16px;font-size:14px}
.rp-h2{font-family:'Baloo 2','Noto Sinhala',sans-serif;color:#7c3aed;font-size:20px;margin:20px 0 10px}
.rp-all{background:#ecfdf5;border-radius:14px;padding:16px;font-size:16px;color:#047857;font-weight:700}
.rp-q{border:1px solid #e2e8f0;border-left:5px solid #7c3aed;border-radius:12px;padding:12px 14px;margin-bottom:10px;break-inside:avoid}
.rp-qt{font-weight:700;margin-bottom:6px;display:flex;gap:10px}
.rp-n{flex:none;width:26px;height:26px;border-radius:50%;background:#7c3aed;color:#fff;font-size:13px;display:inline-flex;align-items:center;justify-content:center}
.rp-wrong{color:#dc2626;font-size:14px}.rp-right{color:#16a34a;font-size:14px}
.rp-why{margin-top:6px;background:#f8fafc;border-radius:8px;padding:8px 10px;font-size:13.5px;color:#334155}
.rp-foot{position:absolute;left:48px;right:48px;bottom:26px;display:flex;justify-content:space-between;font-size:11.5px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:8px}
`;

async function renderPages(result, s, studentName) {
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-10000px;top:0;z-index:-1;";
  host.innerHTML = `<style>${CSS}</style>`;
  document.body.appendChild(host);

  const pages = [];
  const newPage = () => {
    const p = document.createElement("div");
    p.className = "rp-page";
    p.innerHTML = `<div class="rp-body"></div>`;
    host.appendChild(p);
    pages.push(p);
    return p.firstChild;
  };
  let body = newPage();
  const limit = PAGE_H - 44 - 70;
  for (const html of blocks(result, s, studentName)) {
    const wrap = document.createElement("div");
    wrap.innerHTML = html;
    body.appendChild(wrap);
    if (body.scrollHeight > limit && body.childElementCount > 1) {
      body.removeChild(wrap);
      body = newPage();
      body.appendChild(wrap);
    }
  }
  pages.forEach((p, i) => {
    const f = document.createElement("div");
    f.className = "rp-foot";
    f.innerHTML = `<span>${esc(s.reportFooter)}</span><span>${i + 1} / ${pages.length}</span>`;
    p.appendChild(f);
  });

  // wait for logo + fonts
  await Promise.all([...host.querySelectorAll("img")].map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; }))));
  if (document.fonts?.ready) await document.fonts.ready;
  return { host, pages };
}

export async function buildReportPdf(result, s, studentName) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  const { host, pages } = await renderPages(result, s, studentName);
  try {
    const pdf = new jsPDF({ unit: "pt", format: "a4", compress: true });
    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();
    for (let i = 0; i < pages.length; i++) {
      const canvas = await html2canvas(pages[i], { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
      if (i > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, w, h);
    }
    const blob = pdf.output("blob");
    const safe = (x) => String(x).replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
    const fileName = `DreamICT_${safe(studentName) || "Report"}_G${result.grade}_L${result.lessonNumber}.pdf`;
    return new File([blob], fileName, { type: "application/pdf" });
  } finally {
    host.remove();
  }
}

export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const canShareFile = (file) => {
  try {
    return !!(navigator.canShare && navigator.canShare({ files: [file] }));
  } catch {
    return false;
  }
};
