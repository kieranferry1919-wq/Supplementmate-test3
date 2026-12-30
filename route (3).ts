import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ZIP_PATH = path.resolve("/home/user/supplemate-vercel-ready.zip");

export async function GET(req: NextRequest) {
  const isCheck = req.nextUrl.searchParams.get("check") === "1";

  const exists = fs.existsSync(ZIP_PATH);
  if (isCheck) {
    return NextResponse.json({
      available: exists,
      sizeBytes: exists ? fs.statSync(ZIP_PATH).size : 0,
    });
  }

  if (!exists) {
    return NextResponse.json(
      { error: "Source archive is only served in workspace preview mode." },
      { status: 404 }
    );
  }

  const fileBuffer = fs.readFileSync(ZIP_PATH);
  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="supplemate-vercel-ready.zip"',
      "Content-Length": String(fileBuffer.length),
      "Cache-Control": "no-store",
    },
  });
}
