import { NextResponse } from "next/server";
import { clearSessionOn } from "@/lib/session-cookie-clear";
import { clearedSessionLoginUrl } from "@/lib/session-access";

export async function GET(request: Request) {
  const response = NextResponse.redirect(clearedSessionLoginUrl(request.url));
  clearSessionOn(response);
  return response;
}
