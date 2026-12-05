import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import { isAuthenticatedAdmin } from '@/lib/auth';
import Project from '@/models/Project';

interface ProjectInput {
  title: string;
  description: string;
  techStack?: string[];
  repoUrl?: string;
  demoUrl?: string;
  isLab?: boolean;
}

function isProjectInput(value: unknown): value is ProjectInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const input = value as Record<string, unknown>;
  return (
    typeof input.title === 'string' &&
    typeof input.description === 'string' &&
    (input.techStack === undefined ||
      (Array.isArray(input.techStack) &&
        input.techStack.every((item) => typeof item === 'string'))) &&
    (input.repoUrl === undefined || typeof input.repoUrl === 'string') &&
    (input.demoUrl === undefined || typeof input.demoUrl === 'string') &&
    (input.isLab === undefined || typeof input.isLab === 'boolean')
  );
}

export async function GET() {
  try {
    await connectToDatabase();
    const projects = await Project.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: projects });
  } catch (error) {
    console.error('프로젝트 조회 실패:', error);
    return NextResponse.json({ success: false, error: '프로젝트 조회 실패' }, { status: 500 });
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
  if (!isProjectInput(body)) {
    return NextResponse.json({ success: false, error: '잘못된 프로젝트 정보입니다.' }, { status: 400 });
  }
  try {
    await connectToDatabase();
    const created = await Project.create(body);
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error('프로젝트 등록 실패:', error);
    const status = error instanceof mongoose.Error.ValidationError ? 400 : 500;
    return NextResponse.json({ success: false, error: '프로젝트 등록 실패' }, { status });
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
    const deleted = await Project.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, error: '프로젝트를 찾을 수 없습니다.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('프로젝트 삭제 실패:', error);
    return NextResponse.json({ success: false, error: '프로젝트 삭제 실패' }, { status: 500 });
  }
}
