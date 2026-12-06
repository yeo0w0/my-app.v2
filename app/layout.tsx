import type { Metadata } from 'next';
import './globals.css';
import SessionProvider from '@/components/SessionProvider';

export const metadata: Metadata = {
  title: '조하율 | 보안·웹 서버 개발자 포트폴리오',
  description:
    'Next.js와 MongoDB 기반의 풀스택 개인 포트폴리오입니다. 강의 실습 프로젝트, 공지사항 및 보안 아키텍처를 확인하세요.',
  openGraph: {
    title: '조하율 | 개인 포트폴리오 웹 서버',
    description: 'Next.js & MongoDB 기반 풀스택 포트폴리오 및 강의 실습 프로젝트 아카이브',
    type: 'website',
    locale: 'ko_KR',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-slate-950 text-slate-100 antialiased">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
