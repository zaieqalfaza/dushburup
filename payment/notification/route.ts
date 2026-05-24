import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      order_id: orderId,
      status_code: statusCode,
      gross_amount: grossAmount,
      server_key: serverKey,
      transaction_status: transactionStatus,
      transaction_time: transactionTime,
      payment_type: paymentType,
    } = body;

    // Verify signature
    const serverKeyEnv = process.env.MIDTRANS_SERVER_KEY;
    if (!serverKeyEnv) {
      console.error("MIDTRANS_SERVER_KEY not configured");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const crypto = createHmac("sha512", serverKeyEnv);
    crypto.update(orderId + statusCode + grossAmount + serverKeyEnv);
    const signature = crypto.digest("hex");

    if (signature !== body.signature_key) {
      console.error("Invalid signature for order:", orderId);
      return NextResponse.json({ error: "Invalid signature" }, { status: 403 });
    }

    // Find payment by orderId
    const payment = await db.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      console.error("Payment not found for order:", orderId);
      return NextResponse.json(
        { error: "Payment not found" },
        { status: 404 }
      );
    }

    // Update payment status and user isActive based on transaction_status
    let paymentStatus: string;
    let isActive = false;
    let paidAt: Date | null = null;

    switch (transactionStatus) {
      case "settlement":
        paymentStatus = "success";
        isActive = true;
        paidAt = transactionTime ? new Date(transactionTime) : new Date();
        break;
      case "pending":
        paymentStatus = "pending";
        isActive = false;
        break;
      case "expire":
      case "deny":
      case "cancel":
      case "failure":
      case "reversal":
      case "refund":
        paymentStatus = "failed";
        isActive = false;
        break;
      default:
        paymentStatus = "pending";
        isActive = false;
    }

    // Update payment record
    await db.payment.update({
      where: { orderId },
      data: {
        status: paymentStatus,
        paidAt: paidAt,
        paymentType: paymentType || null,
        rawResponse: JSON.stringify(body),
      },
    });

    // Update user isActive
    await db.user.update({
      where: { id: payment.userId },
      data: { isActive },
    });

    console.log(
      `Payment ${orderId} updated: status=${paymentStatus}, isActive=${isActive}`
    );

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (error: unknown) {
    console.error("Payment notification error:", error);
    return NextResponse.json({ status: "ok" }, { status: 200 });
  }
}
