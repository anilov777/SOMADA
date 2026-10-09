import { NextRequest } from "next/server";
import { jsonResponse } from "@/server/api";
import { readDemoSession, DEMO_SESSION_COOKIE } from "@/server/auth/session";
export async function GET(request: NextRequest) {
    const user = readDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
    return jsonResponse({ user }, { status: user ? 200 : 401, headers: { "Cache-Control": "no-store" } });
}
