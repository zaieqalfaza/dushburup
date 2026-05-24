import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

async function getUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as Record<string, unknown>)?.userId;
  return typeof userId === "string" ? userId : null;
}

// GET: get user settings
export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let settings = await db.userSetting.findUnique({
      where: { userId },
    });

    // Create default settings if none exist
    if (!settings) {
      settings = await db.userSetting.create({
        data: {
          userId,
          marketplaces: "{}",
          targetMargin: 20,
          theme: "dark",
        },
      });
    }

    return NextResponse.json({ settings });
  } catch (error: unknown) {
    console.error("Get settings error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PUT: update user settings
export async function PUT(request: NextRequest) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { marketplaces, targetMargin, theme } = body;

    // Upsert settings
    const settings = await db.userSetting.upsert({
      where: { userId },
      update: {
        ...(marketplaces !== undefined && { marketplaces }),
        ...(targetMargin !== undefined && { targetMargin }),
        ...(theme !== undefined && { theme }),
      },
      create: {
        userId,
        marketplaces: marketplaces || "{}",
        targetMargin: targetMargin || 20,
        theme: theme || "dark",
      },
    });

    return NextResponse.json({ settings });
  } catch (error: unknown) {
    console.error("Update settings error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
