import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getCurrentSession();

  return NextResponse.json({
    signedIn: Boolean(session),
    email: session?.user.email ?? null,
  });
}
