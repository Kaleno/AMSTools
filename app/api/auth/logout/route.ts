import { NextResponse } from "next/server";
import { LOGOUT_CACHE_HEADER, LOGOUT_CACHE_HEADER_VALUE } from "@/lib/logout-cache";
import { clearSessionOn } from "@/lib/session-cookie-clear";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  clearSessionOn(response);
  response.headers.set(LOGOUT_CACHE_HEADER, LOGOUT_CACHE_HEADER_VALUE);
  return response;
}
