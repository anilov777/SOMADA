import { NextRequest } from "next/server";
import { isLoginRole, matchesLoginRole } from "@/features/demo-auth/login-roles";
import { applicationOrigin, jsonResponse, mutationOriginError } from "@/server/api";
import { authenticateDemo, createDemoSession, deleteDemoSession, DEMO_SESSION_COOKIE, DEMO_SESSION_SECONDS } from "@/server/auth/session";
export async function POST(request: NextRequest) {
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    let body: unknown;
    try {
        body = await request.json();
    }
    catch {
        return jsonResponse({ error: "Please enter your Account ID and password." }, { status: 400 });
    }
    const values = body as {
        accountId?: unknown;
        password?: unknown;
        loginRole?: unknown;
    } | null;
    if (!values || typeof values.accountId !== "string" || typeof values.password !== "string" || values.accountId.length > 254 || values.password.length > 128)
        return jsonResponse({ error: "Please enter your Account ID and password." }, { status: 400 });
    if (values.loginRole !== undefined && !isLoginRole(values.loginRole))
        return jsonResponse({ error: "Please select a valid sign-in role." }, { status: 400 });
    const user = authenticateDemo(values.accountId, values.password);
    if (!user)
        return jsonResponse({ error: "Incorrect Account ID or password." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    if (isLoginRole(values.loginRole) && !matchesLoginRole(values.loginRole, user.role))
        return jsonResponse({ error: "This account does not match the selected role. Choose the correct role and try again." }, { status: 401, headers: { "Cache-Control": "no-store" } });
    deleteDemoSession(request.cookies.get(DEMO_SESSION_COOKIE)?.value);
    const response = jsonResponse({ redirectTo: user.dashboardPath }, { headers: { "Cache-Control": "no-store" } });
    response.cookies.set(DEMO_SESSION_COOKIE, createDemoSession(user), { httpOnly: true, sameSite: "lax", secure: applicationOrigin(request).startsWith("https://"), path: "/", maxAge: DEMO_SESSION_SECONDS });
    return response;
}
