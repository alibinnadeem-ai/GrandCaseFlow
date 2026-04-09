import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";
import { createCase } from "@/lib/case-service";
import { AppError } from "@/lib/errors";
import { toErrorResponse } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      throw new AppError(401, "Unauthorized");
    }

    const body = await request.json();
    const caseId = await createCase(user, body);

    return NextResponse.json({ caseId }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
