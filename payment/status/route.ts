import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    // Get latest payment for the user
    const payment = await db.payment.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    if (!payment) {
      return NextResponse.json(
        { error: "No payment found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: payment.id,
      orderId: payment.orderId,
      grossAmount: payment.grossAmount,
      status: payment.status,
      paymentType: payment.paymentType,
      paidAt: payment.paidAt,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    });
  } catch (error: unknown) {
    console.error("Payment status error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
