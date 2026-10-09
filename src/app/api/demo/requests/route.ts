import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { submitRequest, visibleRequests } from "@/server/requests/store";
export async function GET() {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    return jsonResponse({ requests: visibleRequests(user) }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (user.role !== "faculty" && user.role !== "classrep")
        return jsonResponse({ error: "You cannot submit requests from this account." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    try {
        return jsonResponse({ request: submitRequest(user, await request.json()) }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check your request details." }, { status: 400 });
    }
}
