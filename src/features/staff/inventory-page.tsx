"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdminIcon from "@/components/admin/admin-icon";
import InventoryDialog from "./inventory-dialog";
import InventoryCards from "./inventory-cards";
import { laboratoryLabel, type StaffLaboratory } from "./config";
import { stockStatus, type InventoryItem } from "./types";
import "./staff.css";

const PAGE_SIZE = 12;

export default function StaffInventoryPage({ laboratory }: { laboratory: StaffLaboratory }) {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [search, setSearch] = useState(""), [status, setStatus] = useState("All"), [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const [dialog, setDialog] = useState<{ item?: InventoryItem; remove?: boolean } | null>(null);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/demo/staff", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not load inventory.");
      if (body.laboratory !== laboratory) throw new Error("Please sign in to the correct laboratory account.");
      setInventory(body.inventory);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load inventory."); }
    finally { setLoading(false); }
  }, [laboratory]);
  useEffect(() => { void load(); }, [load]);
  const searchField = useRef<HTMLInputElement>(null);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("focus") === "search") searchField.current?.focus(); }, []);
  const [category, setCategory] = useState("All");
  const categories = [...new Set(inventory.map(item => item.category))].sort();
  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => inventory.filter(item => (category === "All" || item.category === category) && (status === "All" || stockStatus(item) === status) && `${item.name} ${item.category} ${item.kind}`.toLowerCase().includes(query)), [inventory, status, query, category]);
  const count = filtered.length, pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount), offset = (currentPage - 1) * PAGE_SIZE;
  const lab = laboratoryLabel(laboratory);
  function saved(item?: InventoryItem) {
    if (item) setInventory(previous => previous.some(row => row.id === item.id) ? previous.map(row => row.id === item.id ? item : row) : [item, ...previous]);
    else if (dialog?.item) setInventory(previous => previous.filter(row => row.id !== dialog.item?.id));
    setMessage(item ? "Inventory item saved." : "Inventory item removed."); setDialog(null);
  }
  return <main className="admin-content staff-content">
    <div className="account-page-heading"><div><h1>Manage Inventory</h1><p>Maintain equipment and materials assigned to the {lab}.</p></div></div>
    <section className="account-panel" aria-label="Inventory">
      <div className="workspace-panel-toolbar"><div className="workspace-panel-actions staff-panel-actions"><button className="admin-secondary-button" disabled={loading} onClick={load}>{loading ? "Loading..." : "Refresh"}</button><button className="admin-primary-button" disabled={loading || Boolean(error)} onClick={() => setDialog({})}><AdminIcon name="plus" />Add Inventory Item</button></div></div>
      <div className="account-toolbar"><label className="account-search"><span className="sr-only">Search inventory</span><AdminIcon name="search" /><input ref={searchField} type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search item name, category, or type..." /></label><select className="account-status-filter" aria-label="Filter by status" value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option>All</option>{["In Stock", "Low Stock", "Out of Stock", "Maintenance"].map(option => <option key={option}>{option}</option>)}</select></div>
      <div className="inventory-filter-tabs" role="group" aria-label="Filter inventory by category">{["All", ...categories].map(value => <button type="button" key={value} aria-pressed={category === value} className={category === value ? "is-active" : ""} onClick={() => { setCategory(value); setPage(1); }}>{value}</button>)}</div>
      {message && <p className="staff-feedback" role="status">{message}</p>}{error && <p className="account-form-error" role="alert">{error}</p>}
      {loading ? <p role="status" className="staff-empty">Loading laboratory records...</p> : !count ? <div className="staff-empty"><AdminIcon name="search" /><h3>No inventory items found</h3><p>{query || status !== "All" ? "Try a different search or status filter." : "No records are available yet."}</p></div> : <InventoryCards items={filtered.slice(offset, offset + PAGE_SIZE)} disabled={Boolean(error)} onEdit={item => setDialog({ item })} onDelete={item => setDialog({ item, remove: true })} />}
      {!loading && <div className="account-pagination"><p>{count ? `Showing ${offset + 1} to ${Math.min(offset + PAGE_SIZE, count)} of ${count} entries` : "Showing 0 entries"}</p><nav aria-label="Records pagination"><button aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><AdminIcon name="chevron" /></button><span className="staff-current-page">{currentPage} / {pageCount}</span><button aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}><AdminIcon name="chevron" /></button></nav></div>}
    </section>
    {dialog && <InventoryDialog key={dialog.item?.id ?? "new"} {...dialog} laboratory={laboratory} onClose={() => setDialog(null)} onSaved={saved} />}
  </main>;
}
