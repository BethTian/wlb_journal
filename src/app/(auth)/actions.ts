"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/auth/session";
import { authenticateUser, createUser } from "@/lib/auth/user";
import { signInSchema, signUpSchema } from "@/lib/auth/validation";

export type AuthActionState = {
  error?: string;
};

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Unable to create account.",
    };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (existingUser) {
    return {
      error: "An account with this email already exists.",
    };
  }

  const user = await createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    name: parsed.data.name,
  });

  await createSession(user.id);
  redirect("/");
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Unable to sign in.",
    };
  }

  const user = await authenticateUser(parsed.data.email, parsed.data.password);

  if (!user) {
    return {
      error: "Email or password is incorrect.",
    };
  }

  await createSession(user.id);
  redirect("/");
}

export async function signOutAction() {
  await deleteSession();
  redirect("/signin");
}
