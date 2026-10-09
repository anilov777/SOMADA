import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { readInventory, removeInventory, saveInventory } from "@/server/inventory/store";
async function mutate(request: NextRequest, params: Promise<{
    id: string;
}>, remove: boolean) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (user.role !== "headlab")
        return jsonResponse({ error: "Head Laboratory access required." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    const { id } = await params;
    const item = readInventory().find((item) => item.id === id);
    if (!item)
        return jsonResponse({ error: "Inventory item not found." }, { status: 404 });
    try {
        if (remove) {
            removeInventory(item.laboratory, id);
            return jsonResponse({ removed: true });
        }
        return jsonResponse({ item: saveInventory(item.laboratory, await request.json(), id) }, { headers: { "Cache-Control": "no-store" } });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check the item details." }, { status: 400 });
    }
}
export async function PATCH(request: NextRequest, { params }: {
    params: Promise<{
        id: string;
    }>;
}) { return mutate(request, params, false); }
export async function DELETE(request: NextRequest, { params }: {
    params: Promise<{
        id: string;
    }>;
}) { return mutate(request, params, true); }
