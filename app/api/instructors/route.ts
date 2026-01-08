import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const instructors = await prisma.instructorProfile.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        videos: {
          where: { visibility: "PUBLIC" },
          select: {
            id: true,
            title: true,
            url: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(instructors);
  } catch (err) {
    console.error("GET /api/instructors error:", err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
