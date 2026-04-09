import { NextResponse } from "next/server";

import { clearSession } from "@/lib/auth";
import { toErrorResponse } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await clearSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}
