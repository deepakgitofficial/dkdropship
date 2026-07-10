import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/connect";
import { logger } from "@/lib/logger";

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({ status: "ok", db: "connected" });
  } catch (error) {
    logger.error("Health check failed", { error: (error as Error).message });
    return NextResponse.json({ status: "error", db: "disconnected" }, { status: 503 });
  }
}
