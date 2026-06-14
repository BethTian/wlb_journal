import "server-only";

import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "./password";

type CreateUserInput = {
  email: string;
  password: string;
  name?: string;
  timezone?: string;
};

export async function createUser({
  email,
  password,
  name,
  timezone,
}: CreateUserInput) {
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);

  return prisma.user.create({
    data: {
      email: normalizedEmail,
      passwordHash,
      name: name?.trim() || null,
      timezone: timezone || "America/New_York",
    },
  });
}

export async function authenticateUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user?.passwordHash) {
    return null;
  }

  const validPassword = await verifyPassword(password, user.passwordHash);

  if (!validPassword) {
    return null;
  }

  return user;
}
