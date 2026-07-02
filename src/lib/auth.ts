import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import type { RoleName } from "@prisma/client";

const JWT_SECRET = process.env.JWT_SECRET || "nexus-crm-dev-secret";
const COOKIE_NAME = "nexus_session";

export type SessionPayload = {
  userId: string;
  email: string;
  role: RoleName;
  name: string;
};

export function signSession(payload: SessionPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { department: true },
  });
  return user;
}

export const SESSION_COOKIE = COOKIE_NAME;

export * from "@/lib/roles";
