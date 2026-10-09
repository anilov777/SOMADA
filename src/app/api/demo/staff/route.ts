import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { readInventory, saveInventory, staffLaboratory } from "@/server/inventory/store";
export async function GET() {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    const laboratory = staffLaboratory(user);
    if (!laboratory)
        return jsonResponse({ error: "Staff access required." }, { status: 403 });
    return jsonResponse({ laboratory, inventory: readInventory(laboratory) }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    const laboratory = staffLaboratory(user);
    if (!laboratory)
        return jsonResponse({ error: "Staff access required." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    try {
        return jsonResponse({ item: saveInventory(laboratory, await request.json()) }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check the item details." }, { status: 400 });
    }
}
