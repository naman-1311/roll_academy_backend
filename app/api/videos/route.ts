// app/api/videos/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ---- CORS CONFIG ----
const corsHeaders = {
  "Access-Control-Allow-Origin": "http://localhost:3000",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// ---- GET ALL VIDEOS ----
export async function GET() {
  try {
    const videos = await prisma.video.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(videos, { headers: corsHeaders });
  } catch (err) {
    console.error("GET VIDEOS ERROR:", err);
    return new NextResponse("Error fetching videos", {
      status: 500,
      headers: corsHeaders,
    });
  }
}

// ---- CREATE (UPLOAD) VIDEO ----
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const video = await prisma.video.create({
      data: {
        title: body.title,
        url: body.url,
        description: body.description ?? "",
        visibility: body.visibility ?? "PUBLIC",
      },
    });

    return NextResponse.json(video, { headers: corsHeaders });
  } catch (err) {
    console.error("CREATE VIDEO ERROR:", err);
    return new NextResponse("Error creating video", {
      status: 500,
      headers: corsHeaders,
    });
  }
}

// ---- REQUIRED FOR CORS ----
export function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}
