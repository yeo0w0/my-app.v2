"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SecCatProps {
  isLoggedIn: boolean;
  onForceLogout: () => Promise<void>;
}

type CatPhase = "playing" | "rising" | "pressing" | "returning";

export default function SecCat({ isLoggedIn, onForceLogout }: SecCatProps) {
  const [phase, setPhase] = useState<CatPhase>("playing");
  const runningRef = useRef(false);

  const runLogoutRoutine = useCallback(async () => {
    if (!isLoggedIn || runningRef.current) return;
    runningRef.current = true;

    // 1. 귀찮다는 듯 스르륵 일어남
    setPhase("rising");
    await new Promise((r) => setTimeout(r, 700));

    // 2. 무심하게 로그아웃 처리
    setPhase("pressing");
    await onForceLogout();
    await new Promise((r) => setTimeout(r, 600));

    // 3. 다시 제자리로 복귀 후 조용히 놀기
    setPhase("returning");
    await new Promise((r) => setTimeout(r, 700));

    setPhase("playing");
    runningRef.current = false;
  }, [isLoggedIn, onForceLogout]);

  useEffect(() => {
    if (!isLoggedIn) {
      runningRef.current = false;
      setPhase("playing");
      return;
    }

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 4) {
        void runLogoutRoutine();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        void runLogoutRoutine();
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isLoggedIn, runLogoutRoutine]);

  if (!isLoggedIn && phase === "playing") return null;

  const styleByPhase: Record<CatPhase, string> = {
    playing: "translate-y-0 scale-100 opacity-90",
    rising: "-translate-y-4 scale-105 opacity-100",
    pressing: "-translate-y-6 scale-95 opacity-100",
    returning: "translate-y-0 scale-100 opacity-90",
  };

  const iconByPhase: Record<CatPhase, string> = {
    playing: "🧶🐈",
    rising: "😒🐱",
    pressing: "🐾🔘",
    returning: "🐈‍⬛",
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {isLoggedIn && (
        <button
          type="button"
          onClick={() => void runLogoutRoutine()}
          className="rounded-lg border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-400 hover:border-slate-700 hover:text-slate-200 transition"
          title="Sec Cat 이탈 로그아웃 동작 테스트"
        >
          Sec Cat 테스트
        </button>
      )}

      <div
        aria-label="Sec Cat"
        className={`flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/95 text-3xl shadow-xl select-none transition-all duration-500 ${styleByPhase[phase]}`}
      >
        <span>{iconByPhase[phase]}</span>
      </div>
    </div>
  );
}
