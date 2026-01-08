import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const gymId = searchParams.get("gymId");

    if (!gymId) {
      return NextResponse.json({ subscribed: false }, { status: 400 });
    }

    // 🔐 Read JWT from cookie
    const token = req.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json({ subscribed: false });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as { id: string };

    // ✅ CHECK SUBSCRIPTION FOR THIS USER + GYM
    const subscription = await prisma.subscription.findFirst({
      where: {
        gymId,
        userId: decoded.id,
        status: "PAID",
      },
    });

    return NextResponse.json({
      subscribed: !!subscription,
    });
  } catch (err) {
    console.error("SUBSCRIPTION STATUS ERROR:", err);
    return NextResponse.json({ subscribed: false });
  }
}
