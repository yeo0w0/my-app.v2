"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { SESSION_REQUEST_HEADERS } from "@/lib/session-policy";
import styles from "./SecCat.module.css";

interface SecCatProps {
  remainingMs: number;
  logoutButton: RefObject<HTMLButtonElement | null>;
  onIdleLogout: () => void;
}

const activityEvents = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"];
const reportInterval = 5_000;
const animationDuration = 3_000;

export default function SecCat({ remainingMs, logoutButton, onIdleLogout }: SecCatProps) {
  const cat = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let deadline = Date.now() + remainingMs;
    let idleTimer: number | undefined;
    let activityTimer: number | undefined;
    let animationTimer: number | undefined;
    let checkTimer: number | undefined;
    let lastReport = -Infinity;
    let animationStarted = false;
    let checking = false;
    let reporting = false;
    let pendingActivity = false;
    const controller = new AbortController();

    function positionPaw() {
      const sprite = cat.current;
      const button = logoutButton.current;
      if (!sprite || !button) return;

      const origin = sprite.getBoundingClientRect();
      const target = button.getBoundingClientRect();
      const targetX = target.left + target.width / 2;
      const faceRight = targetX > origin.left + origin.width / 2;
      const pawX = origin.left + origin.width * (faceRight ? 0.8375 : 0.1625);
      const pawY = origin.top + origin.height * 0.55;

      sprite.style.setProperty("--travel-x", `${targetX - pawX}px`);
      sprite.style.setProperty("--travel-y", `${target.top + target.height / 2 - pawY}px`);
      sprite.style.setProperty("--facing", faceRight ? "-1" : "1");
    }

    function startLogout() {
      if (animationStarted || controller.signal.aborted || document.hidden) return;
      animationStarted = true;
      window.clearTimeout(activityTimer);
      positionPaw();
      setLeaving(true);
      animationTimer = window.setTimeout(() => {
        const button = logoutButton.current;
        if (button) button.click();
        else onIdleLogout();
      }, animationDuration);
    }

    function scheduleIdleCheck() {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(checkIdle, Math.max(0, deadline - Date.now()));
    }

    async function checkIdle() {
      if (checking || animationStarted || document.hidden) return;
      if (Date.now() < deadline) {
        scheduleIdleCheck();
        return;
      }

      // Another tab can have extended this session since this tab last reported.
      checking = true;
      const checkedDeadline = deadline;
      checkTimer = window.setTimeout(() => {
        if (deadline === checkedDeadline) startLogout();
      }, reportInterval);
      try {
        const response = await fetch("/api/auth/me", { signal: controller.signal });
        if (!response.ok) throw new Error("Session check failed");
        const session = await response.json();
        if (controller.signal.aborted || animationStarted || deadline !== checkedDeadline) return;
        if (session.user && session.remainingMs > 0) {
          deadline = Date.now() + session.remainingMs;
          scheduleIdleCheck();
        } else {
          startLogout();
        }
      } catch {
        if (deadline === checkedDeadline) startLogout();
      } finally {
        window.clearTimeout(checkTimer);
        checking = false;
      }
    }

    async function reportActivity() {
      if (reporting || !pendingActivity || animationStarted) return;
      pendingActivity = false;
      reporting = true;
      lastReport = Date.now();

      try {
        const response = await fetch("/api/auth/activity", {
          method: "POST",
          headers: SESSION_REQUEST_HEADERS,
          signal: controller.signal,
        });
        if (response.status === 401) {
          deadline = Date.now();
          void checkIdle();
        } else if (response.ok) {
          const { remainingMs: nextRemainingMs } = await response.json();
          if (controller.signal.aborted || animationStarted) return;
          deadline = Date.now() + nextRemainingMs;
          scheduleIdleCheck();
        }
      } catch {
        // The existing deadline still applies if the server cannot be reached.
      } finally {
        reporting = false;
        if (!controller.signal.aborted && pendingActivity) queueActivityReport();
      }
    }

    function queueActivityReport() {
      window.clearTimeout(activityTimer);
      activityTimer = window.setTimeout(
        reportActivity,
        Date.now() + reportInterval >= deadline
          ? 0
          : Math.max(0, reportInterval - (Date.now() - lastReport)),
      );
    }

    function recordActivity(event: Event) {
      if (!event.isTrusted || document.hidden || animationStarted) return;
      if (Date.now() >= deadline) {
        void checkIdle();
        return;
      }
      if (pendingActivity) return;
      pendingActivity = true;
      queueActivityReport();
    }

    function handleVisibility() {
      if (!document.hidden) void checkIdle();
    }

    function updateTarget() {
      if (animationStarted) positionPaw();
    }

    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
      // If the user stays on the page, finish the existing logout animation.
      startLogout();
    }

    function handlePageHide(event: PageTransitionEvent) {
      if (event.persisted) return;
      void fetch("/api/auth/logout", {
        method: "POST",
        headers: SESSION_REQUEST_HEADERS,
        keepalive: true,
      }).catch(() => {
        // The server still expires sessions when the browser drops the request.
      });
    }

    scheduleIdleCheck();
    for (const event of activityEvents) {
      window.addEventListener(event, recordActivity, { capture: true, passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pageshow", handleVisibility);
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("resize", updateTarget);
    window.addEventListener("scroll", updateTarget, { passive: true });

    return () => {
      controller.abort();
      window.clearTimeout(idleTimer);
      window.clearTimeout(activityTimer);
      window.clearTimeout(animationTimer);
      window.clearTimeout(checkTimer);
      for (const event of activityEvents) {
        window.removeEventListener(event, recordActivity, true);
      }
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pageshow", handleVisibility);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("resize", updateTarget);
      window.removeEventListener("scroll", updateTarget);
    };
  }, [remainingMs, logoutButton, onIdleLogout]);

  return (
    <div ref={cat} className={styles.cat} data-leaving={leaving} aria-hidden="true">
      <div className={styles.travel}>
        <div className={styles.sprite} />
      </div>
    </div>
  );
}
