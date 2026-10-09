import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { deleteAccountRecord, readAccounts, readSubjectClasses, saveAccountRecord } from "@/server/accounts/store";
export async function GET() {
    const session = await authorizeApi(["headlab"]);
    if (session.error)
        return session.error;
    return jsonResponse({ accounts: readAccounts(), classes: readSubjectClasses() }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
    const session = await authorizeApi(["headlab"]);
    if (session.error)
        return session.error;
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    try {
        const body = await request.json();
        if (body.action === "delete") {
            deleteAccountRecord(body.id);
            return jsonResponse({ removed: true });
        }
        return jsonResponse(saveAccountRecord(body.account));
    }
    catch (cause) {
        return jsonResponse({ error: cause instanceof Error ? cause.message : "Check account details." }, { status: 400 });
    }
}
