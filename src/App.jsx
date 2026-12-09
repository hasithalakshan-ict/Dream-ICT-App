import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { stringsFor } from "./lib/strings.js";
import { useProfile } from "./lib/store.js";
import { unlockAudio } from "./lib/sound.js";
import { Background } from "./components/ui.jsx";
import Splash from "./screens/Splash.jsx";
import NameScreen from "./screens/NameScreen.jsx";
import MediumScreen from "./screens/MediumScreen.jsx";
import MainScreen from "./screens/MainScreen.jsx";
import LessonsScreen from "./screens/LessonsScreen.jsx";
import QuizScreen from "./screens/QuizScreen.jsx";
import ResultScreen from "./screens/ResultScreen.jsx";
import ReportScreen from "./screens/ReportScreen.jsx";

const NavCtx = createContext(null);
export const useNav = () => useContext(NavCtx);

/**
 * Tiny stack navigator that also works with the phone/browser Back button.
 * Screens can intercept Back with useBackHandler(fn) – return true to stay.
 */
export default function App() {
  const profile = useProfile();
  const s = stringsFor(profile.medium);
  const [stack, setStack] = useState([{ name: "splash" }]);
  const stackRef = useRef(stack);
  stackRef.current = stack;
  const backHandler = useRef(null);
  // shared, non-persistent data between screens (last quiz result)
  const shared = useRef({});

  const navigate = useCallback((name, params = {}, opts = {}) => {
    setStack((st) => {
      let next;
      if (opts.reset) next = [{ name, params }];
      else if (opts.replace) next = [...st.slice(0, -1), { name, params }];
      else if (opts.popTo) {
        const i = st.map((x) => x.name).lastIndexOf(opts.popTo);
        next = [...(i >= 0 ? st.slice(0, i + 1) : st), { name, params }];
      } else next = [...st, { name, params }];
      return next;
    });
  }, []);

  const back = useCallback(() => {
    setStack((st) => (st.length > 1 ? st.slice(0, -1) : st));
  }, []);

  const popTo = useCallback((name) => {
    setStack((st) => {
      const i = st.map((x) => x.name).lastIndexOf(name);
      return i >= 0 ? st.slice(0, i + 1) : st;
    });
  }, []);

  useEffect(() => {
    // One "guard" history entry: the phone's Back button pops it, we handle it, then put it back.
    window.history.pushState({ dreamict: true }, "");
    const onPop = () => {
      if (backHandler.current && backHandler.current()) {
        window.history.pushState({ dreamict: true }, "");
        return;
      }
      if (stackRef.current.length > 1) {
        setStack((st) => st.slice(0, -1));
        window.history.pushState({ dreamict: true }, "");
      }
      // at the root: let the browser leave the app
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = profile.medium === "si" ? "si" : "en";
  }, [profile.medium]);

  const top = stack[stack.length - 1];
  const nav = { navigate, back, popTo, backHandler, shared: shared.current, depth: stack.length };

  let screen;
  switch (top.name) {
    case "splash":
      screen = <Splash s={s} />;
      break;
    case "name":
      screen = <NameScreen s={s} fromSettings={!!top.params?.fromSettings} />;
      break;
    case "medium":
      screen = <MediumScreen fromSettings={!!top.params?.fromSettings} />;
      break;
    case "main":
      screen = <MainScreen s={s} />;
      break;
    case "lessons":
      screen = <LessonsScreen s={s} grade={top.params.grade} />;
      break;
    case "quiz":
      screen = <QuizScreen key={top.params.run} s={s} grade={top.params.grade} lessonId={top.params.lessonId} />;
      break;
    case "result":
      screen = <ResultScreen s={s} />;
      break;
    case "report":
      screen = <ReportScreen s={s} />;
      break;
    default:
      screen = null;
  }

  return (
    <NavCtx.Provider value={nav}>
      <div className={`app ${profile.medium === "si" ? "si" : "en"}`}>
        <Background particles={top.name !== "quiz"} />
        <div key={top.name + JSON.stringify(top.params || {})} style={{ display: "contents" }}>
          {screen}
        </div>
      </div>
    </NavCtx.Provider>
  );
}

export function useBackHandler(fn) {
  const nav = useNav();
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const h = () => fnRef.current();
    nav.backHandler.current = h;
    return () => {
      if (nav.backHandler.current === h) nav.backHandler.current = null;
    };
  }, [nav.backHandler]);
}
