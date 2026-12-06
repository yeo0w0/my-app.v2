import mongoose from "mongoose";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), true);

const project = {
  title: "웹서버보안프로그래밍",
  description: "Next.js 기반 웹서버보안프로그래밍 전공 실습 프로젝트입니다. MongoDB를 활용한 회원 및 공지사항 데이터 관리, Auth.js와 JWT 기반 사용자 인증, bcrypt 비밀번호 해시 검증, Server Actions를 활용한 서버 측 데이터 처리 및 입력값 검증을 구현했습니다. 상품 조회 및 좋아요 기능을 통해 서버와 클라이언트 간 상호작용을 학습했습니다.",
  techStack: ["Next.js", "React", "TypeScript", "MongoDB", "Mongoose", "Auth.js", "JWT", "bcryptjs", "Tailwind CSS", "shadcn/ui"],
  repoUrl: "https://github.com/yeo0w0/my-app1",
  demoUrl: "",
  isLab: false,
};

try {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing");
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  const result = await mongoose.connection.collection("projects").updateOne(
    { repoUrl: { $in: [project.repoUrl, project.repoUrl + ".git", project.repoUrl + "/"] } },
    { $setOnInsert: { ...project, createdAt: new Date(), __v: 0 } },
    { upsert: true }
  );
  console.log(result.upsertedCount ? "프로젝트 등록 완료" : "이미 등록된 프로젝트입니다.");
} catch {
  console.error("프로젝트 등록 실패: DB 연결 및 접근 권한을 확인하세요.");
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
