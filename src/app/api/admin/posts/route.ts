import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { deletePost, listPosts, savePost } from "@/lib/store";
import { sanitizeBlog } from "@/lib/richtext";
import { stripTags } from "@/lib/legacy";
const no = () => NextResponse.json({ message: "Unauthorized" }, { status: 401 });

export async function GET() { if (!(await getAdmin())) return no(); return NextResponse.json({ posts: await listPosts() }); }
export async function POST(request: Request) {
  const me = await getAdmin(); if (!me) return no();
  const b = await request.json().catch(() => ({}));
  const s = (v: unknown, m: number) => (typeof v === "string" ? v.trim().slice(0, m) : "");
  const title = s(b.title, 140), body = sanitizeBlog(s(b.body, 200000)), text = stripTags(body);
  if (!title || (!text && !body.includes("<img"))) return NextResponse.json({ message: "A post needs a title and some content." }, { status: 400 });
  const post = await savePost({ id: typeof b.id === "string" ? b.id : undefined, title, excerpt: s(b.excerpt, 240) || text.slice(0, 160), body, published: !!b.published }, me.name);
  return post ? NextResponse.json({ post }) : NextResponse.json({ message: "Post not found." }, { status: 404 });
}
export async function DELETE(request: Request) {
  if (!(await getAdmin())) return no();
  return (await deletePost(new URL(request.url).searchParams.get("id") || "")) ? NextResponse.json({ ok: true }) : NextResponse.json({ message: "Not found" }, { status: 404 });
}
