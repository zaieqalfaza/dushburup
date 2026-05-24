import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import Midtrans from "midtrans-client";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { userId, email, name, phone } = body;

    if (!userId || !email || !name) {
      return NextResponse.json(
        { error: "userId, email, and name are required" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await db.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Generate orderId
    const orderId = `PC-${Date.now()}`;
    const grossAmount = 149000;

    // Create Payment record
    await db.payment.create({
      data: {
        userId,
        orderId,
        grossAmount,
        status: "pending",
      },
    });

    // Create Midtrans Snap transaction
    const snap = new Midtrans.Snap({
      isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
      serverKey: process.env.MIDTRANS_SERVER_KEY,
      clientKey: process.env.MIDTRANS_CLIENT_KEY,
    });

    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

    const transaction = await snap.createTransaction({
      transaction_details: {
        order_id: orderId,
        gross_amount: grossAmount,
      },
      customer_details: {
        first_name: name,
        email: email,
        phone: phone || "",
      },
      callbacks: {
        finish_url: `${baseUrl}/payment/callback?status=finish`,
        error_url: `${baseUrl}/payment/callback?status=error`,
        pending_url: `${baseUrl}/payment/callback?status=pending`,
      },
    });

    return NextResponse.json({
      snapToken: transaction.token,
      redirectUrl: transaction.redirect_url,
      orderId,
    });
  } catch (error: unknown) {
    console.error("Payment creation error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
