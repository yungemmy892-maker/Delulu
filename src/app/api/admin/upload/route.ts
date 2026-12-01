import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getAdmin } from "@/lib/auth";
import { dataDir } from "@/lib/store";
import { limited } from "@/lib/limit";

const type = (b: Buffer) =>
  b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? "png" : b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? "jpg" :
  b.subarray(0, 4).toString("latin1") === "GIF8" ? "gif" : b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP" ? "webp" : "";

export async function POST(request: Request) {
  const me = await getAdmin(); if (!me) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  if (limited(`upload:${me.id}`, 40, 36e5)) return NextResponse.json({ message: "Too many uploads. Try again later." }, { status: 429 });
  const file = (await request.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ message: "No file received." }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ message: "Pictures must be 5 MB or smaller." }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer()), ext = type(buf);
  if (!ext) return NextResponse.json({ message: "Use a PNG, JPG, GIF or WebP picture." }, { status: 400 });
  const name = `${randomUUID()}.${ext}`;
  await fs.mkdir(path.join(dataDir, "uploads"), { recursive: true });
  await fs.writeFile(path.join(dataDir, "uploads", name), buf);
  return NextResponse.json({ url: `/api/media/${name}` });
}
