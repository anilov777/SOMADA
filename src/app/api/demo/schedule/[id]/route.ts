import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { removeOfficialBlock, saveOfficialBlock } from "@/server/schedule/store";
import { reservationBlocks } from "@/server/requests/store";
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
    if (remove)
        return removeOfficialBlock(id) ? jsonResponse({ removed: true }) : jsonResponse({ error: "Official block not found." }, { status: 404 });
    try {
        return jsonResponse({ block: saveOfficialBlock(await request.json(), id, reservationBlocks()) });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check the schedule details." }, { status: 400 });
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
