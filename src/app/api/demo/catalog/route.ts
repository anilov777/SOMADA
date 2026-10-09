import { authorizeApi, jsonResponse } from "@/server/api";
import { readInventorySummary } from "@/server/inventory/store";
import { equipmentCatalog } from "@/features/lab-dashboard/equipment-catalog";
export async function GET() {
    const session = await authorizeApi();
    if (session.error)
        return session.error;
    const inventory = new Map(readInventorySummary().map(item => [`${item.laboratory}:${item.catalogId}`, item]));
    const catalog = equipmentCatalog.flatMap(source => source.laboratories.map(laboratory => { const item = inventory.get(`${laboratory}:${source.id}`); return { ...source, laboratories: [laboratory], stock: item?.condition === "Usable" ? item.stock : 0 }; }));
    return jsonResponse({ catalog }, { headers: { "Cache-Control": "no-store" } });
}
