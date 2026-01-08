import { NextRequest, NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(req: NextRequest) {
  try {
    const { gymId } = await req.json();

    if (!gymId) {
      return NextResponse.json(
        { message: "Gym ID required" },
        { status: 400 }
      );
    }

    // 🔐 Read JWT from cookie (App Router safe)
    const token = req.cookies.get("auth_token")?.value;
    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as { id: string };

    const order = await razorpay.orders.create({
      amount: 999 * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    await prisma.subscription.create({
      data: {
        userId: decoded.id,
        gymId,
        razorpayOrderId: order.id,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("CREATE ORDER ERROR:", err);
    return NextResponse.json(
      { message: "Create order failed" },
      { status: 500 }
    );
  }
}
