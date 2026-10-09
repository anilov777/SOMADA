import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { getDemoSession } from "./auth/session";
import type { DemoRole } from "@/features/demo-auth/types";
export function applicationOrigin(request: NextRequest): string {
    const configured = process.env.APP_ORIGIN?.trim() || process.env.RENDER_EXTERNAL_URL?.trim();
    if (!configured)
        return request.nextUrl.origin;
    const url = new URL(configured);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash)
        throw new Error("APP_ORIGIN must be an HTTP(S) origin without a path, credentials, query, or fragment.");
    return url.origin;
}
export function jsonResponse(body: unknown, init: ResponseInit = {}) {
    const headers = new Headers(init.headers);
    headers.set("Cache-Control", "no-store");
    return NextResponse.json(body, { ...init, headers });
}
export async function authorizeApi(roles?: readonly DemoRole[], message = "This account cannot access this resource.") {
    const user = await getDemoSession();
    if (!user)
        return { user: null, error: jsonResponse({ error: "Please sign in." }, { status: 401 }) } as const;
    if (roles && !roles.includes(user.role))
        return { user: null, error: jsonResponse({ error: message }, { status: 403 }) } as const;
    return { user, error: null } as const;
}
export function mutationOriginError(request: NextRequest) {
    const origin = request.headers.get("origin");
    if ((origin && origin !== applicationOrigin(request)) || request.headers.get("sec-fetch-site") === "cross-site") {
        return jsonResponse({ error: "Submit from this website." }, { status: 403 });
    }
    return null;
}
