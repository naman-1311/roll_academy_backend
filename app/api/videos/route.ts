// app/api/videos/route.ts
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

// ---- CORS CONFIG ----
const corsHeaders = {
  "Access-Control-Allow-Origin": "http://localhost:3000",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// ---- GET ALL VIDEOS ----
export async function GET(req: Request) {
  try {
    const token = await getToken({
      req: req as any,
      secret: process.env.NEXTAUTH_SECRET,
    });

    // If no token, return ALL videos (for frontend proxy to filter)
    // Frontend and backend use different auth systems
    if (!token) {
      console.log("⚠️ No authentication token - returning all videos for frontend proxy");
      const allVideos = await prisma.video.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          uploadedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
      return NextResponse.json(allVideos, { headers: corsHeaders });
    }

    const userId = token.id as string;
    const userRole = token.role as string;

    console.log("🔍 Fetching videos for user:", userId, "role:", userRole);

    // Build the where clause based on user role
    let whereClause: any = {};

    if (userRole !== "ADMIN") {
      // For non-admin users, show videos that are:
      // 1. PUBLIC (visible to everyone), OR
      // 2. Assigned to this specific user (targetedId === userId), OR
      // 3. Not assigned to anyone (targetedId === null)
      whereClause = {
        OR: [
          { visibility: "PUBLIC" },
          { targetedId: userId },
          { targetedId: null }
        ]
      };
    }
    // Admins see all videos (no where clause needed)

    const videos = await prisma.video.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
      include: {
        uploadedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    console.log(`✅ Found ${videos.length} videos for user ${userId} (role: ${userRole})`);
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
