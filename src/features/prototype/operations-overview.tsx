import Link from "next/link";
import AdminIcon from "@/components/admin/admin-icon";
import NavigationIcon from "@/components/dashboard/navigation-icon";
import type { OperationsData } from "./types";
import { Badge, date, labLabel } from "./ui";
import RecordsTable from "./records-table";

export default function OperationsOverview({ data, loading, base, head, laboratory }: { data: OperationsData | null; loading: boolean; base: string; head: boolean; laboratory: string }) {
  const inventory = (data?.inventory ?? []).filter(row => laboratory === "all" || row.laboratory === laboratory);
  const requests = (data?.requests ?? []).filter(row => laboratory === "all" || row.snapshot.laboratory === laboratory);
  const slips = (data?.slips ?? []).filter(row => laboratory === "all" || row.laboratory === laboratory);
  const completed = slips.filter(row => row.status === "Completed");
  const completedSessions = (data?.usage ?? []).filter(row => laboratory === "all" || row.laboratory === laboratory);
  const usage = new Map<string, number>(), professors = new Map<string, number>();
  for (const slip of completed) {
    for (const item of slip.items) if (item.consumed) usage.set(item.name, (usage.get(item.name) ?? 0) + item.consumed);
  }
  for (const session of completedSessions) {
    const name = requests.find(row => row.reference === session.reservation)?.assignedClass?.faculty ?? session.requester;
    professors.set(name, (professors.get(name) ?? 0) + 1);
  }
  const topItems = [...usage].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topProfessors = [...professors].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const consumed = [...usage.values()].reduce((sum, count) => sum + count, 0);
  const totalUsage = topProfessors.reduce((sum, [, count]) => sum + count, 0);
  const colors = ["#06235e", "#ff6555", "#20b89a", "#f5be2b", "#875bd0"];
  let angle = 0;
  const gradient = topProfessors.map(([, count], index) => { const start = angle; angle += count / totalUsage * 100; return `${colors[index]} ${start}% ${angle}%`; }).join(", ");
  const inventoryPath = head ? "inventory-overview" : "manage-inventory";
  const borrowingPath = head ? "borrowing-returns" : "borrowing-slip-records";
  const logPath = head ? "circuits-logs" : "laboratory-records";
  const quick = [
    { slug: inventoryPath, title: "Inventory Finder", copy: "Quick search across inventory", icon: "search" as const },
    { slug: inventoryPath, title: "Inventory Management", copy: "Add, edit, and track items", icon: "inventory" as const },
    { slug: "reservation-requests", title: "Lab Service Requests", copy: "Prepare approved requests", icon: "calendar" as const },
    { slug: borrowingPath, title: "Borrowing & Returns", copy: "Issue items and process returns", icon: "report" as const },
    { slug: logPath, title: "Laboratory Logs", copy: "Review usage and item outcomes", icon: "logs" as const },
    { slug: "waste-disposal", title: "Waste Disposal", copy: "Track disposal records", icon: "inventory" as const },
    ...(head ? [{ slug: "schedule-management", title: "Lab Schedule", copy: "View bookings and room availability", icon: "calendar" as const }] : []),
  ];
  return <>
    <section className="proto-cards">{[{ label: "Total Inventory Items", value: inventory.length, icon: "inventory" as const }, { label: "Low Stock Alert", value: inventory.filter(item => item.stock <= 5).length, icon: "tasks" as const }, { label: "Requests in Progress", value: requests.filter(row => !["Cancelled", "Rejected", "Completed"].includes(row.status)).length, icon: "calendar" as const }, { label: "Items Consumed", value: consumed, icon: "report" as const }].map(item => <article className="proto-stat" key={item.label}><span className="proto-stat-icon"><AdminIcon name={item.icon} /></span><div><p>{item.label}</p><strong>{loading ? "…" : item.value}</strong></div></article>)}</section>
    <section className="overview-chart-grid" aria-label="Laboratory usage summary">
      <article className="overview-chart"><h2>Frequently Used Consumables</h2>{topItems.length ? <div className="consumable-chart" role="img" aria-label={topItems.map(([name, value]) => `${name}: ${value} consumed`).join(", ")}>{topItems.map(([name, value]) => <div className="consumable-bar" key={name}><span>{value}</span><div style={{ height: `${Math.max(8, value / topItems[0][1] * 145)}px` }} /><small>{name}</small></div>)}</div> : <p className="overview-chart-empty">Consumable usage appears after a session return is completed.</p>}</article>
      <article className="overview-chart"><h2>Professor / Requester Usage</h2>{topProfessors.length ? <div className="requester-chart"><div className="usage-donut" style={{ background: `conic-gradient(${gradient})` }} role="img" aria-label={`${totalUsage} completed sessions`}><span>{totalUsage}<small>sessions</small></span></div><ul>{topProfessors.map(([name, value], index) => <li key={name}><i style={{ background: colors[index] }} /><span>{name}</span><strong>{value}</strong></li>)}</ul></div> : <p className="overview-chart-empty">Completed session usage appears here.</p>}</article>
    </section>
    <section className="overview-recent" aria-label="Latest borrowing session"><RecordsTable variant="cards" headings={["Borrowing Slip", "Borrowers / Section", "Laboratory", "Status", "Actions"]} rows={slips.slice().sort((a, b) => b.issuedAt.localeCompare(a.issuedAt)).slice(0, 1).map(row => ({ key: row.id, cells: [<><strong>{row.id}</strong><small>{row.reservation} · {date(row.issuedAt)}</small></>, <>{row.students.map(student => student.name).join(", ")}<small>{row.section}</small></>, labLabel(row.laboratory), <Badge value={row.status} />, <Link className="proto-link-button" href={`${base}/${borrowingPath}`}>View Borrowing Records</Link>] }))} /></section>
    <section className="overview-quick"><h2>Quick Access</h2><div className="overview-quick-grid">{quick.map((item, index) => <Link key={item.title} href={`${base}/${item.slug}${index === 0 ? "?focus=search" : ""}`}><span className="overview-quick-icon">{index === 0 ? <img src="/design/search.png" width="24" height="19" alt="" /> : <NavigationIcon slug={item.slug} fallback={<AdminIcon name={item.icon} />} />}</span><span className="overview-quick-arrow" aria-hidden="true">↗</span><strong>{item.title}</strong></Link>)}</div></section>
  </>;
}
