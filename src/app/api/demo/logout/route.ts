import { NextRequest, NextResponse } from "next/server";
import { applicationOrigin, mutationOriginError } from "@/server/api";
import { deleteDemoSession, DEMO_SESSION_COOKIE } from "@/server/auth/session";
export async function POST(request: NextRequest) {
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    deleteDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
    const origin = applicationOrigin(request);
    const response = NextResponse.redirect(new URL("/", origin), { status: 303 });
    response.headers.set("Cache-Control", "no-store");
    response.cookies.set(DEMO_SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https://"), path: "/", maxAge: 0 });
    return response;
}
