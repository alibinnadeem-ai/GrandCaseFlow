import { redirect } from "next/navigation";

import { LoginForm } from "@/components/LoginForm";
import { SetupGuide } from "@/components/SetupGuide";
import { getSessionUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (!isDatabaseConfigured()) {
    return <SetupGuide />;
  }

  const user = await getSessionUser();
  if (user) {
    redirect("/");
  }

  return <LoginForm />;
}
