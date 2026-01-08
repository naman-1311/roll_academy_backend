import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const instructor = await prisma.instructorProfile.findUnique({
      where: { id: params.id },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        videos: {
          where: { visibility: "PUBLIC" },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!instructor) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    return NextResponse.json(instructor);
  } catch (err) {
    console.error("GET /api/instructors/[id] error:", err);
    return NextResponse.json({ message: "Error" }, { status: 500 });
  }
}
