import { NextResponse } from "next/server";

import { getSessionUser } from "@/lib/auth";
import { addRemark } from "@/lib/case-service";
import { AppError } from "@/lib/errors";
import { toErrorResponse } from "@/lib/http";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await getSessionUser();
    if (!user) {
      throw new AppError(401, "Unauthorized");
    }

    const { id } = await context.params;
    const body = await request.json();

    await addRemark(id, user, body);

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
