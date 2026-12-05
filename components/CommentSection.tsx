"use client";

import { useCallback, useEffect, useState } from "react";

interface UserSession {
  userId: string;
  username: string;
  role: "user" | "admin";
}

interface CommentItem {
  _id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
}

interface CommentSectionProps {
  user: UserSession | null;
  onOpenAuth: () => void;
}

export default function CommentSection({
  user,
  onOpenAuth,
}: CommentSectionProps) {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  const loadComments = useCallback(async () => {
    try {
      const res = await fetch("/api/comments");
      const data = await res.json();
      if (!res.ok || !data.success || !Array.isArray(data.data)) {
        setLoadError(data.message || "댓글을 불러오지 못했습니다.");
        return;
      }
      setComments(data.data);
      setLoadError("");
    } catch {
      setLoadError("댓글을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    }
  }, []);

  useEffect(() => {
    void loadComments();
  }, [loadComments]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "댓글 등록 실패");
        return;
      }
      setContent("");
      await loadComments();
    } catch {
      setError("댓글 등록 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      const res = await fetch("/api/comments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, content: editText }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setLoadError(data.message || "댓글 수정에 실패했습니다.");
        return;
      }
      setEditingId(null);
      setEditText("");
      await loadComments();
    } catch {
      setLoadError("댓글 수정 중 오류가 발생했습니다.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/comments?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setLoadError(data.message || "댓글 삭제에 실패했습니다.");
        return;
      }
      await loadComments();
    } catch {
      setLoadError("댓글 삭제 중 오류가 발생했습니다.");
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl sm:text-2xl font-bold text-white">
        💬 방명록 & 댓글
      </h2>

      {user ? (
        <form
          onSubmit={handleCreate}
          className="space-y-2.5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
        >
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              작성자:{" "}
              <strong className="text-indigo-300">{user.username}</strong>
            </span>
            <span>{content.length} / 500</span>
          </div>
          <textarea
            rows={3}
            required
            maxLength={500}
            placeholder="포트폴리오나 프로젝트에 대한 의견을 남겨주세요."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white"
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500"
            >
              댓글 등록
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 text-sm text-slate-400">
          <span>로그인한 회원만 댓글을 작성할 수 있습니다.</span>
          <button
            onClick={onOpenAuth}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500"
          >
            로그인 / 회원가입
          </button>
        </div>
      )}

      {loadError && (
        <p role="alert" className="text-sm text-rose-400">
          {loadError}
        </p>
      )}

      <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/60">
        {comments.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            첫 번째 댓글을 남겨보세요.
          </p>
        ) : (
          comments.map((c) => {
            const canManage =
              user &&
              (user.role === "admin" ||
                user.userId === c.authorId ||
                user.username === c.authorName);

            return (
              <div key={c._id} className="space-y-2 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">
                      {c.authorName}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(c.createdAt).toLocaleString("ko-KR")}
                    </span>
                  </div>
                  {canManage && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(c._id);
                          setEditText(c.content);
                        }}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(c._id)}
                        className="text-xs text-rose-400 hover:text-rose-300"
                      >
                        삭제
                      </button>
                    </div>
                  )}
                </div>

                {editingId === c._id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="rounded-lg bg-slate-800 px-3 py-1 text-xs text-slate-300"
                      >
                        취소
                      </button>
                      <button
                        onClick={() => handleUpdate(c._id)}
                        className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white"
                      >
                        저장
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap text-sm text-slate-300">
                    {c.content}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
