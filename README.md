# Dream ICT – Web App (සිහින වලට ICT)

The Dream ICT Android app rebuilt as a website that works on any phone, tablet or computer, ready to deploy on **Vercel**.

Everything from the Android app is here:

- Animated splash with the slogan logo → name (asked once) → medium (Sinhala / English) → grades 6–11 → lessons → quiz
- 1,600 questions with explanations (Grade 10 already updated to the new syllabus)
- 20-question quizzes, 30-minute timer, combos 🔥, 50:50 ✂️ and +2 min ⏳ power-ups
- XP, 10 levels, coins, ⭐ stars, daily streaks, 15 badges, level-up and badge pop-ups, confetti, animated emojis, sounds and background music
- Result screen and a **PDF report** (what went wrong, the correct answer and why) that can be saved or shared to WhatsApp / Telegram. Sinhala text renders correctly in the PDF
- Trophy room, Teacher page (qualifications, YouTube "Stay subscribed", website), settings
- Works offline after the first visit and can be installed to the home screen ("Install app" button on Android Chrome; Share → Add to Home Screen on iPhone)
- Dream Bot AI tutor through a server-side function, so the API key is never in the browser. It is **off by default** (see below)

Progress is saved in the student's browser on that device. No accounts and no database.

---

## Deploy to Vercel (free, about 5 minutes)

### Option A – GitHub + Vercel (recommended: every push updates the site)
1. Create a new repository on github.com (it can be **private**) and upload everything in this folder **except** `node_modules` and `dist`.
2. Go to **vercel.com → Sign up with GitHub → Add New… → Project**, pick the repository, then click **Import**.
3. Vercel detects **Vite** automatically (build command `npm run build`, output folder `dist`). Click **Deploy**.
4. After about a minute you get a link like `https://dream-ict.vercel.app`. Share it with students.

### Option B – Vercel CLI (no GitHub)
```bash
npm i -g vercel
cd dream-ict-web
vercel          # first time: log in, accept the defaults
vercel --prod   # publish
```

### Use your own domain (optional)
Vercel → Project → **Settings → Domains** → add e.g. `app.hasithalakshan.com`, then add the DNS record Vercel shows at your domain provider.

> Vercel's free **Hobby** plan is meant for personal, non-commercial projects. If the app becomes part of paid classes, look at Vercel's Pro plan, or deploy the same `dist` folder free on Netlify or Cloudflare Pages.

---

## Dream Bot (AI tutor) – off by default
The AI Bot tab only appears when the server says Dream Bot is on. To switch it on, go to Vercel → Project → **Settings → Environment Variables** and add:

| Name | Value |
|---|---|
| `AI_ENABLED` | `true` |
| `GEMINI_API_KEY` | your Google AI Studio key |
| `GEMINI_MODEL` | `gemini-flash-lite-latest` (optional) |

Then **Redeploy**. The key stays on Vercel's server (`api/chat.js`) and is never sent to the browser. There's a basic limit of 20 questions per 10 minutes per student.

⚠️ **Before switching it on:** Google's Gemini API terms don't allow apps that are aimed at, or likely to be used by, people under 18. Dream ICT is for school students, so use an AI provider whose terms allow this, or keep the bot off.

---

## Run it on your computer
```bash
npm install
npm run dev        # opens http://localhost:5173
npm run build      # production build into dist/
npm run preview    # test the production build
```
(`npm run dev` doesn't run the `/api` function, so the bot tab stays hidden locally. Use `vercel dev` to test the bot.)

## Editing questions
Files: `public/questions/en/gradeN.json` and `public/questions/si/gradeN.json`.
Each question is one line: `[question, correct answer, wrong 1, wrong 2, wrong 3, explanation]`.
The app shuffles questions and answers every time. Keep the same lesson `id`s in both languages so stars and progress match.

After changing questions, bump `CACHE` in `public/sw.js` (e.g. `dreamict-v2`) so phones that saved the app offline pick up the new files quickly.

## Project layout
```
api/chat.js          Vercel serverless function for Dream Bot
public/              questions, sounds (mp3), fonts, images, manifest, service worker
src/App.jsx          screen navigation (also handles the phone's Back button)
src/screens/         Splash, Name, Medium, Home/Bot/Trophies/Teacher tabs, Lessons, Quiz, Result, Report
src/lib/             strings (EN + SI), game rules, progress store, sounds, PDF report, AI client
vercel.json          Vercel settings
```
