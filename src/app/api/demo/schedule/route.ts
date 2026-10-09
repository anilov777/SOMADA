import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { readOfficialBlocks, saveOfficialBlock } from "@/server/schedule/store";
import { reservationBlocks } from "@/server/requests/store";
import { staffLaboratory } from "@/server/inventory/store";
import { laboratoryRooms } from "@/features/lab-dashboard/room-availability";
export async function GET() {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    const laboratory = staffLaboratory(user);
    const allowed = (roomId: string) => !laboratory || laboratoryRooms.find((room) => room.id === roomId)?.laboratory === laboratory;
    return jsonResponse({ blocks: readOfficialBlocks().filter((block) => allowed(block.roomId)), reservations: reservationBlocks().filter((block) => allowed(block.roomId)) }, { headers: { "Cache-Control": "no-store" } });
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
        return jsonResponse({ block: saveOfficialBlock(await request.json(), undefined, reservationBlocks()) }, { status: 201 });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check the schedule details." }, { status: 400 });
    }
}
