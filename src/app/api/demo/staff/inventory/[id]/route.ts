import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { readInventory, removeInventory, saveInventory, staffLaboratory } from "@/server/inventory/store";
async function mutate(request: NextRequest, params: Promise<{
    id: string;
}>, remove: boolean) {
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
    const { id } = await params;
    if (!readInventory(laboratory).some((item) => item.id === id))
        return jsonResponse({ error: "Item not found in your laboratory." }, { status: 404 });
    try {
        if (remove) {
            removeInventory(laboratory, id);
            return jsonResponse({ removed: true });
        }
        return jsonResponse({ item: saveInventory(laboratory, await request.json(), id) }, { headers: { "Cache-Control": "no-store" } });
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
