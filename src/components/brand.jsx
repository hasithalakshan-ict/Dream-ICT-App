import { play } from "../lib/sound.js";
import { YouTubeIcon } from "./ui.jsx";

export const BRAND = {
  teacher: "Hasitha Lakshan",
  teacherSi: "හසිත ලක්ෂාන්",
  slogan: "සිහින වලට ICT",
  website: "https://hasithalakshan.com",
  youtube: "https://www.youtube.com/@hasithalakshan-ict",
  youtubeHandle: "@hasithalakshan-ict",
  qualifications: [
    ["🎓", "BSc.(Hons) in Creative Computing – SLIIT"],
    ["📜", "HND in IT – SLIIT"],
    ["🎬", "Certified 3D Animator – IIT"],
  ],
  tagline: "ලංකාවේ වැඩියෙන්ම වැඩ කරන තොරතුරු තාක්ෂණ පන්තිය 😎",
  classes: [
    ["🏫", "රොටරි - නුගේගොඩ", "Rotary – Nugegoda"],
    ["🤖", "AI Institute - කොට්ටාව", "AI Institute – Kottawa"],
    ["🌐", "ලංකාවටම Online", "Online – island-wide"],
  ],
  phones: ["0740638741", "0760430967"],
  whatsapp: "94740638741",
  program: [
    [
      "සියලු පාඩම් සංවිධානාත්මකව නිර්මාණය කළ නිබන්ධන භාවිතයෙන් ආවරණය කිරීම.",
      "Every lesson covered with well-organised tutes.",
    ],
    [
      "පාඩමක් අවසන් වූ පසු එම පාඩම සාරාංශ කරමින් සැකසූ Mindmap එකක් ලබා දීම.",
      "A summary Mindmap after every lesson.",
    ],
    [
      "මගහැරුණු පාඩම් කොටස් වෙබ් අඩවිය ඔස්සේ නැරඹීමේ පහසුකම.",
      "Missed a class? Watch it on the website.",
    ],
    [
      "පාඩම්වලට වෙන වෙනම සැකසූ ප්‍රශ්න පත්‍ර , පසුගිය විභාග ප්‍රශ්න පත්‍ර හා ආදර්ශ ප්‍රශ්න පත්‍ර සාකච්චා කිරීම.",
      "Lesson-wise papers, past papers and model papers discussed.",
    ],
  ],
};

export function YouTubeCard({ s }) {
  return (
    <a className="yt press" href={BRAND.youtube} target="_blank" rel="noopener noreferrer" onClick={() => play("tap")}>
      <YouTubeIcon />
      <div className="yt-text">
        <div className="head" style={{ fontSize: 17 }}>{s.stayConnected}</div>
        <div className="small dim">{s.youtubeSub} · {BRAND.youtubeHandle}</div>
      </div>
      <span className="sub-btn">🔔 {s.staySubscribed}</span>
    </a>
  );
}
