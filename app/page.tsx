"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import ProjectCard, { ProjectItem } from "@/components/ProjectCard";
import CommentSection from "@/components/CommentSection";
import AuthModal from "@/components/AuthModal";
import SecCat from "@/components/SecCat";

interface UserSession {
  userId: string;
  username: string;
  role: "user" | "admin";
}

interface NoticeItem {
  _id: string;
  title: string;
  content: string;
  category: "업데이트" | "프로젝트" | "강의실습";
  createdAt: string;
}

export default function HomePage() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [dataError, setDataError] = useState("");

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [filter, setFilter] = useState<"all" | "lab" | "personal">("all");

  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    techStack: "",
    repoUrl: "",
    demoUrl: "",
    isLab: true,
  });

  const [noticeForm, setNoticeForm] = useState({
    title: "",
    content: "",
    category: "업데이트" as "업데이트" | "프로젝트" | "강의실습",
  });

  const isAdmin = user?.role === "admin";

  const fetchAllData = useCallback(async () => {
    try {
      const [meRes, projRes, noticeRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/projects"),
        fetch("/api/notices"),
      ]);
      const [meData, projData, noticeData] = await Promise.all([
        meRes.json(),
        projRes.json(),
        noticeRes.json(),
      ]);

      setUser(meData.user ?? null);
      const errors: string[] = [];

      if (projRes.ok && projData.success && Array.isArray(projData.data)) {
        setProjects(projData.data);
      } else {
        errors.push(projData.error || "프로젝트를 불러오지 못했습니다.");
      }

      if (noticeRes.ok && noticeData.success && Array.isArray(noticeData.data)) {
        setNotices(noticeData.data);
      } else {
        errors.push(noticeData.error || "공지사항을 불러오지 못했습니다.");
      }

      setDataError(errors.join(" "));
    } catch {
      setDataError("서버 응답을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }, []);

  useEffect(() => {
    void fetchAllData();
  }, [fetchAllData]);

  const handleLogout = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        setDataError("로그아웃에 실패했습니다. 다시 시도해 주세요.");
        return;
      }
      setUser(null);
      setDataError("");
    } catch {
      setDataError("로그아웃 중 서버 연결 오류가 발생했습니다.");
    }
  }, []);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...projectForm,
      techStack: projectForm.techStack
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        setDataError("프로젝트 저장에 실패했습니다. 권한과 서버 상태를 확인해 주세요.");
        return;
      }
      setProjectForm({
        title: "",
        description: "",
        techStack: "",
        repoUrl: "",
        demoUrl: "",
        isLab: true,
      });
      void fetchAllData();
    } catch {
      setDataError("프로젝트 저장 중 서버 연결 오류가 발생했습니다.");
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        setDataError("프로젝트 삭제에 실패했습니다.");
        return;
      }
      void fetchAllData();
    } catch {
      setDataError("프로젝트 삭제 중 서버 연결 오류가 발생했습니다.");
    }
  };

  const handleAddNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(noticeForm),
      });
      if (!res.ok) {
        setDataError("공지사항 등록에 실패했습니다. 권한과 서버 상태를 확인해 주세요.");
        return;
      }
      setNoticeForm({ title: "", content: "", category: "업데이트" });
      void fetchAllData();
    } catch {
      setDataError("공지사항 등록 중 서버 연결 오류가 발생했습니다.");
    }
  };

  const handleDeleteNotice = async (id: string) => {
    try {
      const res = await fetch(`/api/notices?id=${id}`, { method: "DELETE" });
      if (!res.ok) {
        setDataError("공지사항 삭제에 실패했습니다.");
        return;
      }
      void fetchAllData();
    } catch {
      setDataError("공지사항 삭제 중 서버 연결 오류가 발생했습니다.");
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (filter === "lab") return p.isLab;
    if (filter === "personal") return !p.isLab;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="text-base sm:text-lg font-extrabold tracking-tight text-white"
            >
              조하율 <span className="text-indigo-400">Portfolio</span>
            </Link>
            <Link
              href="/about"
              className="text-xs sm:text-sm font-medium text-slate-300 hover:text-white"
            >
              자기소개
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <span className="hidden sm:inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                  {isAdmin ? "● 관리자" : "● 회원"} · {user.username}
                </span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-slate-700"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500"
              >
                로그인 / 회원가입
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
        {dataError && (
          <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
            {dataError}
          </p>
        )}
        <header className="space-y-4 border-b border-slate-800 pb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            Next.js + MongoDB Full-Stack Web Server
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            개인 포트폴리오 & 강의 실습 아카이브
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-400">
            강의 실습 프로젝트의 저장소 및 배포 링크, 공지사항, 로그인 기반 댓글
            기능, 그리고 이탈 시 조용히 일어나 로그아웃을 누르는{" "}
            <strong className="text-slate-200">Sec Cat</strong>이 적용된 웹
            서버입니다.
          </p>
        </header>

        {isAdmin && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 rounded-2xl border border-indigo-500/40 bg-indigo-950/20 p-5 sm:p-6">
            <form onSubmit={handleAddProject} className="space-y-3">
              <h2 className="text-lg font-bold text-indigo-300">
                + 새 프로젝트 / 강의 실습 등록
              </h2>
              <input
                type="text"
                required
                placeholder="프로젝트 제목"
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
              <textarea
                required
                rows={2}
                placeholder="프로젝트 설명"
                value={projectForm.description}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    description: e.target.value,
                  })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
              <input
                type="text"
                placeholder="기술 스택 (쉼표 구분: Next.js, MongoDB, TypeScript)"
                value={projectForm.techStack}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, techStack: e.target.value })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="url"
                  placeholder="GitHub 저장소 URL (선택)"
                  value={projectForm.repoUrl}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, repoUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
                <input
                  type="url"
                  placeholder="Live Demo 배포 URL (선택)"
                  value={projectForm.demoUrl}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, demoUrl: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={projectForm.isLab}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, isLab: e.target.checked })
                  }
                  className="rounded border-slate-700 bg-slate-900"
                />
                강의 실습 프로젝트로 분류
              </label>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                프로젝트 저장
              </button>
            </form>

            <form onSubmit={handleAddNotice} className="space-y-3">
              <h2 className="text-lg font-bold text-emerald-300">
                + 새 공지사항 작성
              </h2>
              <div className="flex gap-2">
                <select
                  value={noticeForm.category}
                  onChange={(e) =>
                    setNoticeForm({
                      ...noticeForm,
                      category: e.target.value as
                        | "업데이트"
                        | "프로젝트"
                        | "강의실습",
                    })
                  }
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
                >
                  <option value="업데이트">업데이트</option>
                  <option value="프로젝트">프로젝트</option>
                  <option value="강의실습">강의실습</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="공지 제목"
                  value={noticeForm.title}
                  onChange={(e) =>
                    setNoticeForm({ ...noticeForm, title: e.target.value })
                  }
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
                />
              </div>
              <textarea
                required
                rows={4}
                placeholder="업데이트 내역이나 안내 내용을 입력하세요."
                value={noticeForm.content}
                onChange={(e) =>
                  setNoticeForm({ ...noticeForm, content: e.target.value })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                공지사항 게시
              </button>
            </form>
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-white">
            📢 공지사항 (Notice)
          </h2>
          {notices.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-500">
              등록된 공지사항이 없습니다.
            </div>
          ) : (
            <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/60">
              {notices.map((notice) => (
                <div
                  key={notice._id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-medium text-indigo-300">
                        {notice.category}
                      </span>
                      <h3 className="font-bold text-white text-sm sm:text-base">
                        {notice.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-400">
                      {notice.content}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-xs text-slate-500">
                      {new Date(notice.createdAt).toLocaleDateString("ko-KR")}
                    </span>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteNotice(notice._id)}
                        className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-500/25"
                      >
                        삭제
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              🚀 프로젝트 및 강의 실습
            </h2>
            <div className="flex gap-2">
              {[
                { key: "all", label: "전체" },
                { key: "lab", label: "강의 실습" },
                { key: "personal", label: "개인 프로젝트" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() =>
                    setFilter(tab.key as "all" | "lab" | "personal")
                  }
                  className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium transition ${
                    filter === tab.key
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-900 text-slate-400 hover:text-white border border-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-500">
              표시할 프로젝트가 없습니다. 관리자 로그인 후 프로젝트를 추가해
              보세요.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  isAdmin={isAdmin}
                  onDelete={(id) => void handleDeleteProject(id)}
                />
              ))}
            </div>
          )}
        </section>

        <CommentSection user={user} onOpenAuth={() => setShowAuthModal(true)} />
      </main>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={() => void fetchAllData()}
        />
      )}

      <SecCat isLoggedIn={Boolean(user)} onForceLogout={handleLogout} />
    </div>
  );
}
