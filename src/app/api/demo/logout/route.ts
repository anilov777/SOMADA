import { NextRequest, NextResponse } from "next/server";
import { mutationOriginError } from "@/server/api";
import { deleteDemoSession, DEMO_SESSION_COOKIE } from "@/server/auth/session";
export async function POST(request: NextRequest) {
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    deleteDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
    const response = NextResponse.redirect(new URL("/", request.url), { status: 303 });
    response.headers.set("Cache-Control", "no-store");
    response.cookies.set(DEMO_SESSION_COOKIE, "", { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: 0 });
    return response;
}
