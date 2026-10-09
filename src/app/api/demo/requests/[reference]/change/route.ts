import { NextRequest } from "next/server";
import { authorizeApi, jsonResponse, mutationOriginError } from "@/server/api";
import { changeReservation } from "@/server/requests/store";
export async function POST(request: NextRequest, { params }: {
    params: Promise<{
        reference: string;
    }>;
}) {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const user = session.user;
    if (!["faculty", "classrep"].includes(user.role))
        return jsonResponse({ error: "Only the submitting requester can change a reservation." }, { status: 403 });
    const originError = mutationOriginError(request);
    if (originError)
        return originError;
    try {
        return jsonResponse({ record: changeReservation(user, (await params).reference, await request.json()) });
    }
    catch (error) {
        return jsonResponse({ error: error instanceof Error ? error.message : "Check the reservation change." }, { status: 400 });
    }
}
