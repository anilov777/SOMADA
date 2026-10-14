import type { ReactNode } from "react";

const assets: Record<string, string> = {
  "": "home", overview: "home", "inventory-overview": "inventory", "manage-inventory": "inventory", "service-request": "request", "request-review": "records", "reservation-requests": "records", "reservation-status": "records", "my-reservations": "records", "borrowing-returns": "records", "borrowing-slip-records": "records", "borrowing-slips": "records", "clearance-management": "clearance", "clearance-status": "clearance", "physics-logs": "physics", "circuits-logs": "circuits", "laboratory-records": "outcomes", "schedule-management": "schedule", schedule: "schedule", "waste-disposal": "disposal", "daily-tasks": "tasks",
};

export default function NavigationIcon({ slug, fallback }: { slug: string; fallback: ReactNode }) {
  const name = assets[slug];
  if (!name) return <span className="workspace-nav-icon">{fallback}</span>;
  return <span className="workspace-nav-icon" aria-hidden="true"><img src={`/design/nav-${name}.png`} alt="" width="24" height="24" /></span>;
}
