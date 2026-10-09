import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { readInventory, saveInventory } from "@/server/inventory/store";
export async function GET() {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (user.role !== "headlab")
        return jsonResponse({ error: "Head Laboratory access required." }, { status: 403 });
    return jsonResponse({ inventory: readInventory() }, { headers: { "Cache-Control": "no-store" } });
}
export async function POST(request: NextRequest) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (user.role !== "headlab")
        return jsonResponse({ error: "Head Laboratory access required." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    try {
        const input = await request.json();
        if (!input || (input.laboratory !== "physics" && input.laboratory !== "circuits"))
            throw new Error("Choose Physics or Circuits Laboratory.");
        return jsonResponse({ item: saveInventory(input.laboratory, input) }, { status: 201, headers: { "Cache-Control": "no-store" } });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check the item details." }, { status: 400 });
    }
}
