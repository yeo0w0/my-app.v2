import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import Comment from "@/models/Comment";
import { checkRateLimit, getCurrentUser, sanitizeString } from "@/lib/security";

export async function GET() {
  try {
    await connectToDatabase();
    const comments = await Comment.find({}).sort({ createdAt: -1 }).limit(100);
    return NextResponse.json({ success: true, data: comments });
  } catch (error) {
    console.error("댓글 조회 실패:", error);
    return NextResponse.json(
      { success: false, message: "댓글을 불러오지 못했습니다." },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "로그인 후 댓글을 작성할 수 있습니다." },
      { status: 401 },
    );
  }
  if (!checkRateLimit(`comment:${user.userId}`, 5, 30_000)) {
    return NextResponse.json(
      { success: false, message: "댓글을 너무 빠르게 작성하고 있습니다." },
      { status: 429 },
    );
  }

  const body = await req.json();
  const content = sanitizeString(body.content, 500);
  if (!content) {
    return NextResponse.json(
      { success: false, message: "댓글 내용을 1~500자로 입력해 주세요." },
      { status: 400 },
    );
  }

  await connectToDatabase();
  const authorObjectId = mongoose.Types.ObjectId.isValid(user.userId)
    ? new mongoose.Types.ObjectId(user.userId)
    : new mongoose.Types.ObjectId();

  const created = await Comment.create({
    authorId: authorObjectId,
    authorName: user.username,
    content,
  });

  return NextResponse.json({ success: true, data: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const body = await req.json();
  const id = typeof body.id === "string" ? body.id : "";
  const content = sanitizeString(body.content, 500);
  if (!mongoose.Types.ObjectId.isValid(id) || !content) {
    return NextResponse.json(
      { success: false, message: "잘못된 요청입니다." },
      { status: 400 },
    );
  }

  await connectToDatabase();
  const target = await Comment.findById(id);
  if (!target) {
    return NextResponse.json(
      { success: false, message: "댓글을 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  const isOwner =
    String(target.authorId) === user.userId ||
    target.authorName === user.username;
  if (!isOwner && user.role !== "admin") {
    return NextResponse.json(
      { success: false, message: "수정 권한이 없습니다." },
      { status: 403 },
    );
  }

  target.content = content;
  await target.save();
  return NextResponse.json({ success: true, data: target });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, message: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, message: "잘못된 ID입니다." },
      { status: 400 },
    );
  }

  await connectToDatabase();
  const target = await Comment.findById(id);
  if (!target) {
    return NextResponse.json(
      { success: false, message: "댓글을 찾을 수 없습니다." },
      { status: 404 },
    );
  }

  const isOwner =
    String(target.authorId) === user.userId ||
    target.authorName === user.username;
  if (!isOwner && user.role !== "admin") {
    return NextResponse.json(
      { success: false, message: "삭제 권한이 없습니다." },
      { status: 403 },
    );
  }

  await Comment.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
