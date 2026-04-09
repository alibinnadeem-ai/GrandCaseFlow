import "server-only";

import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { User } from "@/types";

import { getUserByEmail, getUserById } from "@/lib/data";

const SESSION_COOKIE = "grand_flow_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret() {
  const raw = process.env.AUTH_SECRET ?? "change-me-before-production";
  return new TextEncoder().encode(raw);
}

function mapUser(record: Awaited<ReturnType<typeof getUserById>>): User | null {
  if (!record) {
    return null;
  }

  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    dept: record.dept,
  };
}

export async function createSession(user: User) {
  const token = await new SignJWT({
    email: user.email,
    role: user.role,
    dept: user.dept,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSessionSecret());

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function loginWithPassword(email: string, password: string) {
  const record = await getUserByEmail(email.toLowerCase().trim());
  if (!record) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(password, record.passwordHash);
  if (!passwordMatches) {
    return null;
  }

  const user = mapUser(record);
  if (!user) {
    return null;
  }

  await createSession(user);
  return user;
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  try {
    const verified = await jwtVerify(token, getSessionSecret());
    const userId = verified.payload.sub;
    if (!userId) {
      return null;
    }

    const record = await getUserById(userId);
    return mapUser(record);
  } catch {
    return null;
  }
}

export async function requireSessionUser() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return user;
}
