import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { mutateOperation, operationsData } from "@/server/operations/store";
export async function GET() {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    return jsonResponse(operationsData(user), { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (!["headlab", "physics-staff", "circuits-staff"].includes(user.role))
        return jsonResponse({ error: "This account has read-only access." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    try {
        return jsonResponse({ message: mutateOperation(user, await request.json()), data: operationsData(user) });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check your record." }, { status: 400 });
    }
}
