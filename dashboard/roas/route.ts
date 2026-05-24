import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function getUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as Record<string, unknown>)?.userId;
  return typeof userId === "string" ? userId : null;
}

// GET: list ROAS records for authenticated user
export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const records = await db.roasRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ records });
  } catch (error: unknown) {
    console.error("Get ROAS records error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: create ROAS record
export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { date, marketplace, revenue, spend, roas } = body;

    if (!date || !marketplace || revenue === undefined || spend === undefined) {
      return NextResponse.json(
        { error: "date, marketplace, revenue, and spend are required" },
        { status: 400 }
      );
    }

    const calculatedRoas = roas || (spend > 0 ? revenue / spend : 0);

    const record = await db.roasRecord.create({
      data: {
        userId,
        date,
        marketplace,
        revenue,
        spend,
        roas: calculatedRoas,
      },
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (error: unknown) {
    console.error("Create ROAS record error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE: delete by id (check ownership)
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
        { error: "Record id is required" },
        { status: 400 }
      );
    }

    // Verify ownership
    const record = await db.roasRecord.findFirst({
      where: { id, userId },
    });

    if (!record) {
      return NextResponse.json(
        { error: "ROAS record not found or unauthorized" },
        { status: 404 }
      );
    }

    await db.roasRecord.delete({
      where: { id },
    });

    return NextResponse.json({ message: "ROAS record deleted successfully" });
  } catch (error: unknown) {
    console.error("Delete ROAS record error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
