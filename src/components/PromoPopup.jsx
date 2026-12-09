import { useEffect, useState } from "react";
import { play } from "../lib/sound.js";
import { BRAND } from "./brand.jsx";

// Shown once per visit, a few seconds after the student lands on the home page.
let shownThisVisit = false;
const DELAY_MS = 2500;

export default function PromoPopup({ s }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (shownThisVisit) return;
    const t = setTimeout(() => {
      shownThisVisit = true;
      setOpen(true);
      play("badge", 0.5);
    }, DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;
  const close = () => {
    play("tap");
    setOpen(false);
  };

  return (
    <div className="promo-overlay" onClick={close} role="dialog" aria-modal="true" aria-label="2027 ICT class">
      <div className="promo-box" onClick={(e) => e.stopPropagation()}>
        <button className="promo-close" onClick={close} aria-label={s.close} title={s.close}>
          ✕
        </button>
        <img src="/img/promo_2027.jpg" alt="2027 නව පන්ති ආරම්භය – 10 සහ 11 ශ්‍රේණි ICT පන්තිය, හසිත ලක්ෂාන්" />
        <div className="promo-actions">
          <a className="btn sm wa" href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer" onClick={() => play("tap")}>
            💬 WhatsApp
          </a>
          <a className="btn sm green" href={`tel:${BRAND.phones[0]}`} onClick={() => play("tap")}>
            📞 {s.call}
          </a>
        </div>
      </div>
    </div>
  );
}
