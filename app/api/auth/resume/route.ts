import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";

/** Signed cookie on /login. Inactive accounts are cleared inside getCurrentUser. */
export async function GET(request: Request) {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.redirect(new URL("/dashboard", request.url));
}
