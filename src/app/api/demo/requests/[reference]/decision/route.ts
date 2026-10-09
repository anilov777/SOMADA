import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { decideRequest } from "@/server/requests/store";
export async function POST(request: NextRequest, { params }: {
    params: Promise<{
        reference: string;
    }>;
}) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (user.role !== "dean" && user.role !== "faculty")
        return jsonResponse({ error: "Only the assigned reviewer can make this decision." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    let body;
    try {
        body = await request.json();
    }
    catch {
        return jsonResponse({ error: "Invalid decision." }, { status: 400 });
    }
    if (!body || !["Approved", "Rejected"].includes(body.decision) || typeof body.remarks !== "string")
        return jsonResponse({ error: "Choose Approve or Reject and enter valid remarks." }, { status: 400 });
    const result = decideRequest(user, (await params).reference, body.decision, body.remarks);
    return jsonResponse(result, { status: result.status, headers: { "Cache-Control": "no-store" } });
}
