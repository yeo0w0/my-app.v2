"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import SecCat from "@/components/SecCat";
import { SESSION_REQUEST_HEADERS } from "@/lib/session-policy";

interface UserSession {
  userId: string;
  username: string;
  role: "user" | "admin";
}

interface ActiveSession {
  user: UserSession;
  remainingMs: number;
}

const SessionContext = createContext({
  user: null as UserSession | null,
  sessionError: "",
  refreshSession: async () => {},
  logout: async (_idle: boolean) => {},
  logoutButton: null as React.RefObject<HTMLButtonElement | null> | null,
});

export function useSession() {
  return useContext(SessionContext);
}

export function LogoutButton() {
  const { user, logout, logoutButton } = useSession();
  if (!user) return null;

  return (
    <button
      ref={logoutButton}
      type="button"
      onClick={(event) => void logout(!event.nativeEvent.isTrusted)}
      className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-700"
    >
      로그아웃
    </button>
  );
}

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [sessionError, setSessionError] = useState("");
  const logoutButton = useRef<HTMLButtonElement>(null);
  const loggingOut = useRef(false);
  const requestVersion = useRef(0);

  const refreshSession = useCallback(async () => {
    const version = ++requestVersion.current;
    try {
      const response = await fetch("/api/auth/me");
      if (!response.ok) throw new Error("Session check failed");
      const data = await response.json();
      if (version !== requestVersion.current) return;
      setSession(data.user ? data : null);
      setSessionError("");
    } catch {
      if (version === requestVersion.current) {
        setSessionError("로그인 상태를 확인하지 못했습니다.");
      }
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const logout = useCallback(async (idle: boolean) => {
    if (loggingOut.current) return;
    loggingOut.current = true;
    requestVersion.current++;

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: SESSION_REQUEST_HEADERS,
      });
      if (!response.ok) {
        setSessionError("로그아웃에 실패했습니다. 다시 시도해 주세요.");
        return;
      }
      setSession(null);
      setSessionError("");
    } catch {
      setSessionError("로그아웃 중 서버 연결 오류가 발생했습니다.");
    } finally {
      if (idle) setSession(null);
      loggingOut.current = false;
    }
  }, []);

  const idleLogout = useCallback(() => void logout(true), [logout]);

  return (
    <SessionContext.Provider value={{
      user: session?.user ?? null,
      sessionError,
      refreshSession,
      logout,
      logoutButton,
    }}>
      {children}
      {session && (
        <SecCat
          remainingMs={session.remainingMs}
          logoutButton={logoutButton}
          onIdleLogout={idleLogout}
        />
      )}
    </SessionContext.Provider>
  );
}
