import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function getUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as Record<string, unknown>)?.userId;
  return typeof userId === "string" ? userId : null;
}

// GET: list sales for authenticated user
export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sales = await db.sales.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ sales });
  } catch (error: unknown) {
    console.error("Get sales error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: create sales record
export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      date,
      productName,
      marketplace,
      qty,
      price,
      hppPerUnit,
      adSpend = 0,
    } = body;

    if (!date || !productName || !marketplace || !qty || !price) {
      return NextResponse.json(
        {
          error:
            "date, productName, marketplace, qty, and price are required",
        },
        { status: 400 }
      );
    }

    const sale = await db.sales.create({
      data: {
        userId,
        date,
        productName,
        marketplace,
        qty,
        price,
        hppPerUnit: hppPerUnit || 0,
        adSpend,
      },
    });

    return NextResponse.json({ sale }, { status: 201 });
  } catch (error: unknown) {
    console.error("Create sale error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE: delete sales by id (check ownership)
export async function DELETE(request: NextRequest) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Sale id is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const sale = await db.sales.findFirst({
      where: { id, userId },
    });

    if (!sale) {
      return NextResponse.json(
        { error: "Sale not found or unauthorized" },
        { status: 404 }
      );
    }

    await db.sales.delete({
      where: { id },
    });

    return NextResponse.json({ message: "Sale deleted successfully" });
  } catch (error: unknown) {
    console.error("Delete sale error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
