import type { OperationsData, Slip } from "./types";
type Issue = { key: string; slip: Slip; inventoryId: string; name: string; reason: "Broken" | "Lost"; quantity: number };
export function pendingIssues(data: OperationsData): Issue[] {
  return data.slips.filter(slip=>slip.status==="Completed").flatMap(slip=>slip.items.flatMap(item=>(["Broken","Lost"] as const).filter(reason=>(reason==="Broken"?item.broken:item.lost)>0&&!data.clearances.some(row=>row.slipId===slip.id&&row.item===item.name&&row.reason===reason)).map(reason=>({key:`${slip.id}|${item.inventoryId}|${reason}`,slip,inventoryId:item.inventoryId,name:item.name,reason,quantity:reason==="Broken"?item.broken:item.lost}))));
}

export function notificationEvents(data: OperationsData, laboratory: string, query: string) {
  const search = query.trim().toLowerCase();
  return data.requests.filter(record => laboratory === "all" || record.snapshot.laboratory === laboratory).flatMap(record => (record.history ?? []).map((event, index) => ({ ...event, key: record.reference + "-" + index, reference: record.reference }))).filter(event => (event.action + " " + event.by + " " + event.reference).toLowerCase().includes(search)).sort((a, b) => b.at.localeCompare(a.at));
}
