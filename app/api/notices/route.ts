import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import { isAuthenticatedAdmin } from '@/lib/auth';
import Notice from '@/models/Notice';

const noticeCategories = ['업데이트', '프로젝트', '강의실습'] as const;

interface NoticeInput {
  title: string;
  content: string;
  category?: (typeof noticeCategories)[number];
}

function isNoticeInput(value: unknown): value is NoticeInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const input = value as Record<string, unknown>;
  return (
    typeof input.title === 'string' &&
    typeof input.content === 'string' &&
    (input.category === undefined ||
      noticeCategories.some((category) => category === input.category))
  );
}

export async function GET() {
  try {
    await connectToDatabase();
    const notices = await Notice.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: notices });
  } catch (error) {
    console.error('공지사항 조회 실패:', error);
    return NextResponse.json({ success: false, error: '공지사항 조회 실패' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ success: false, error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ success: false, error: '잘못된 요청입니다.' }, { status: 400 });
  }
  if (!isNoticeInput(body)) {
    return NextResponse.json({ success: false, error: '잘못된 공지사항 정보입니다.' }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const created = await Notice.create(body);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error('공지사항 등록 실패:', error);
    const status = error instanceof mongoose.Error.ValidationError ? 400 : 500;
    return NextResponse.json({ success: false, error: '공지사항 등록 실패' }, { status });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAuthenticatedAdmin())) {
    return NextResponse.json({ success: false, error: '관리자 권한이 필요합니다.' }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ success: false, error: 'ID가 필요합니다.' }, { status: 400 });
  }
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ success: false, error: '잘못된 ID입니다.' }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const deleted = await Notice.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: '공지사항을 찾을 수 없습니다.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('공지사항 삭제 실패:', error);
    return NextResponse.json({ success: false, error: '공지사항 삭제 실패' }, { status: 500 });
  }
}
