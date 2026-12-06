import mongoose from "mongoose";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), true);

const projects = [{
  title: "웹서버보안프로그래밍",
  description: "Next.js 기반 웹서버보안프로그래밍 전공 실습 프로젝트입니다. MongoDB를 활용한 회원 및 공지사항 데이터 관리, Auth.js와 JWT 기반 사용자 인증, bcrypt 비밀번호 해시 검증, Server Actions를 활용한 서버 측 데이터 처리 및 입력값 검증을 구현했습니다. 상품 조회 및 좋아요 기능을 통해 서버와 클라이언트 간 상호작용을 학습했습니다.",
  techStack: ["Next.js", "React", "TypeScript", "MongoDB", "Mongoose", "Auth.js", "JWT", "bcryptjs", "Tailwind CSS", "shadcn/ui"],
  repoUrl: "https://github.com/yeo0w0/my-app1",
  demoUrl: "",
  isLab: false,
}, {
  "title": "InfoSec Hub — 정보보안 지식 아카이브",
  "description": "3인 팀으로 제작한 정보보안 지식 아카이브 웹사이트입니다. 디지털 포렌식, 포너블, 리버싱, 시스템 하드닝, 네트워크 보안의 5개 분야를 구조화했습니다. 반응형 웹 구현을 담당하여 CSS 미디어 쿼리와 JavaScript 기반 모바일 메뉴 및 인터랙션을 개발하고, 시스템 하드닝과 네트워크 보안 학습 콘텐츠를 작성했습니다.",
  "techStack": [
    "HTML5",
    "CSS3",
    "JavaScript",
    "Git",
    "GitHub Pages"
  ],
  "repoUrl": "https://github.com/yeo0w0/web-mid-fin",
  "demoUrl": "",
  "isLab": false
}];

try {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing");
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  for (const project of projects) {
  const result = await mongoose.connection.collection("projects").updateOne(
    { repoUrl: { $in: [project.repoUrl, project.repoUrl + ".git", project.repoUrl + "/"] } },
    { $setOnInsert: { ...project, createdAt: new Date(), __v: 0 } },
    { upsert: true }
  );
  console.log(project.title + ": " + (result.upsertedCount ? "프로젝트 등록 완료" : "이미 등록된 프로젝트입니다."));
  }
} catch {
  console.error("프로젝트 등록 실패: DB 연결 및 접근 권한을 확인하세요.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
