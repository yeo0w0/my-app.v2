import Link from "next/link";
import { LogoutButton } from "@/components/SessionProvider";

export default function AboutPage() {
  const focusAreas = [
    {
      title: "서버 & 인프라 운영",
      desc: "Linux와 Windows Server 환경 구성, 서비스 안정성 점검, 웹 서버 및 데이터베이스 연동 구조에 관심을 두고 학습하고 있습니다.",
    },
    {
      title: "웹 & 시스템 보안",
      desc: "인증·인가 흐름, 접근 제어, 입력값 검증 및 보안 헤더 등 기본적인 취약점 방어 원리를 프로젝트에 적용해 보고 있습니다.",
    },
    {
      title: "풀스택 프로토타이핑",
      desc: "Next.js, TypeScript, MongoDB를 활용해 아이디어를 실제 동작하는 웹 서비스와 실습 아카이브 형태로 구현하고 있습니다.",
    },
  ];

  const tools = [
    "Next.js",
    "React",
    "TypeScript",
    "MongoDB & Mongoose",
    "Linux / Windows Server",
    "VMware / VirtualBox",
    "Wireshark",
    "Git & GitHub",
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="text-base sm:text-lg font-extrabold tracking-tight text-white"
          >
            조하율 <span className="text-indigo-400">Portfolio</span>
          </Link>
          <div className="flex items-center gap-4 text-xs sm:text-sm font-medium">
            <Link href="/" className="text-slate-300 hover:text-white">
              프로젝트·공지
            </Link>
            <Link href="/about" className="text-indigo-400">
              자기소개
            </Link>
            <LogoutButton />
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6 sm:py-14">
        <header className="space-y-4 border-b border-slate-800 pb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            About Me
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            조하율
          </h1>
          <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-300">
            정보보호를 전공하며 리눅스·서버 환경과 웹 애플리케이션 보안, 그리고
            실제 동작하는 서비스 구조를 차근차근 익혀 나가고 있습니다. 거창한
            수식보다 직접 만들어 보고 검증하면서 하나씩 쌓아가는 과정을 중요하게
            생각합니다.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">관심 분야 및 방향성</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {focusAreas.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-2"
              >
                <h3 className="text-base font-bold text-indigo-300">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">다뤄본 도구 및 환경</h2>
          <div className="flex flex-wrap gap-2">
            {tools.map((tool) => (
              <span
                key={tool}
                className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs sm:text-sm text-slate-200"
              >
                {tool}
              </span>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">활동 및 기록 요약</h2>
          <ul className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 sm:p-6 text-xs sm:text-sm text-slate-300">
            <li>
              <strong className="text-white">
                팀 웹 프로젝트 (SECURECOMMERCE):
              </strong>{" "}
              인증 흐름, 장바구니·주문 API 및 데모 화면 구현 참여 및 동작 검증
            </li>
            <li>
              <strong className="text-white">
                강의 실습 및 개인 포트폴리오 웹 서버:
              </strong>{" "}
              Next.js와 MongoDB 기반 실습 저장소/배포 링크 아카이브, 공지사항,
              댓글, Sec Cat 구현
            </li>
            <li>
              <strong className="text-white">지속적인 업데이트 계획:</strong>{" "}
              학습한 내용과 실습 결과물을 포트폴리오에 꾸준히 기록하고 보완해
              나갈 예정
            </li>
          </ul>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
          <div className="text-xs sm:text-sm text-slate-400">
            GitHub:{" "}
            <span className="text-slate-200 font-medium">
              github.com/yeo0w0
            </span>
          </div>
          <Link
            href="/"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500"
          >
            프로젝트 목록 보러 가기 →
          </Link>
        </section>
      </main>
    </div>
  );
}
