import { NextResponse } from "next/server";

import { loginWithPassword } from "@/lib/auth";
import { toErrorResponse } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };

    if (!body.email || !body.password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const user = await loginWithPassword(body.email, body.password);
    if (!user) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    return NextResponse.json(user);
  } catch (error) {
    return toErrorResponse(error);
  }
}
