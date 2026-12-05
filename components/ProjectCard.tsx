"use client";

export interface ProjectItem {
  _id: string;
  title: string;
  description: string;
  techStack: string[];
  repoUrl?: string;
  demoUrl?: string;
  isLab: boolean;
}

interface ProjectCardProps {
  project: ProjectItem;
  isAdmin: boolean;
  onDelete: (id: string) => void;
}

const isValidUrl = (url?: string) =>
  Boolean(url && url.trim().startsWith("http"));

export default function ProjectCard({
  project,
  isAdmin,
  onDelete,
}: ProjectCardProps) {
  const hasRepo = isValidUrl(project.repoUrl);
  const hasDemo = isValidUrl(project.demoUrl);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 transition hover:border-indigo-500/60">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                project.isLab
                  ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30"
                  : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
              }`}
            >
              {project.isLab ? "강의 실습" : "개인 프로젝트"}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                hasDemo
                  ? "bg-sky-500/15 text-sky-300"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              {hasDemo ? "● 배포 완료" : "○ 배포 준비 중"}
            </span>
          </div>

          {isAdmin && (
            <button
              onClick={() => onDelete(project._id)}
              className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-500/25"
            >
              삭제
            </button>
          )}
        </div>

        <h3 className="mb-2 text-lg sm:text-xl font-bold text-white">
          {project.title}
        </h3>
        <p className="mb-4 text-sm leading-relaxed text-slate-400">
          {project.description}
        </p>

        <div className="mb-6 flex flex-wrap gap-1.5">
          {project.techStack.map((tech, idx) => (
            <span
              key={idx}
              className="rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-4 border-t border-slate-800/80 text-xs sm:text-sm font-semibold">
        {hasRepo ? (
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-slate-200 transition hover:bg-slate-700"
          >
            GitHub 저장소 ↗
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-slate-600 cursor-not-allowed"
          >
            저장소 비공개 / 준비 중
          </span>
        )}

        {hasDemo ? (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center rounded-xl bg-indigo-600 px-3 py-2.5 text-white transition hover:bg-indigo-500"
          >
            Live Demo ↗
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-slate-600 cursor-not-allowed"
          >
            배포 준비 중
          </span>
        )}
      </div>
    </article>
  );
}
