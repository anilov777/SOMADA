"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AdminIcon from "@/components/admin/admin-icon";
import { laboratoryLabel, type StaffLaboratory } from "./config";
import InventoryDialog from "./inventory-dialog";
import InventoryCards from "./inventory-cards";
import { stockStatus, type InventoryItem } from "./types";
import "./staff.css";


export default function HeadlabInventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState("");
  const [search, setSearch] = useState(""), [laboratory, setLaboratory] = useState<"All" | StaffLaboratory>("All"), [status, setStatus] = useState("All"), [page, setPage] = useState(1), [message, setMessage] = useState("");
  const [dialog, setDialog] = useState<{ item?: InventoryItem; remove?: boolean } | null>(null);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/demo/inventory", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Could not load inventory.");
      setInventory(body.inventory);
    } catch (error) { setError(error instanceof Error ? error.message : "Could not load inventory. Try again."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  const searchField = useRef<HTMLInputElement>(null);
  useEffect(() => { if (new URLSearchParams(window.location.search).get("focus") === "search") searchField.current?.focus(); }, []);
  const [category, setCategory] = useState("All");
  const categories = [...new Set(inventory.map(item => item.category))].sort();
  const query = search.trim().toLowerCase();
  const filtered = inventory.filter((item) => (category === "All" || item.category === category) && (laboratory === "All" || item.laboratory === laboratory) && (status === "All" || stockStatus(item) === status) && `${item.name} ${item.category} ${item.kind}`.toLowerCase().includes(query));
  const pageCount = Math.max(1, Math.ceil(filtered.length / 12)), currentPage = Math.min(page, pageCount), offset = (currentPage - 1) * 12;
  function saved(item?: InventoryItem) {
    const previous = dialog?.item;
    setInventory((items) => item ? previous ? items.map((existing) => existing.id === item.id ? item : existing) : [item, ...items] : items.filter((existing) => existing.id !== previous?.id));
    setMessage(item ? `${item.name} ${previous ? "updated" : "added"} in ${laboratoryLabel(item.laboratory)} inventory.` : `${previous?.name} removed from inventory.`);
    if (!previous && item) { setCategory("All"); setSearch(""); setLaboratory(item.laboratory); setStatus("All"); setPage(1); }
  }
  return <main className="admin-content staff-content" aria-labelledby="headlab-inventory-title">
    <header className="account-page-heading"><div><h1 id="headlab-inventory-title">Inventory Overview</h1><p>Manage equipment, materials, and item images across the Physics and Circuits Laboratories.</p></div><div className="staff-panel-actions"><button className="admin-secondary-button" disabled={loading} onClick={load}>{loading ? "Loading…" : "Refresh"}</button><button className="admin-primary-button" disabled={loading || !!error} onClick={() => setDialog({})}><AdminIcon name="plus" />Add Inventory Item</button></div></header>
    <section className="account-panel">

      <div className="account-toolbar headlab-inventory-toolbar"><label className="account-search"><span className="sr-only">Search inventory</span><AdminIcon name="search" /><input ref={searchField} type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search item name, category, or type…" /></label><select className="account-status-filter" aria-label="Filter by laboratory" value={laboratory} onChange={(event) => { setLaboratory(event.target.value as "All" | StaffLaboratory); setPage(1); }}><option value="All">All Laboratories</option><option value="physics">Physics Laboratory</option><option value="circuits">Circuits Laboratory</option></select><select className="account-status-filter" aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="All">All Status</option>{["In Stock", "Low Stock", "Out of Stock", "Maintenance"].map((option) => <option key={option}>{option}</option>)}</select></div>
      <div className="inventory-filter-tabs" role="group" aria-label="Filter inventory by category">{["All", ...categories].map(value => <button type="button" key={value} aria-pressed={category === value} className={category === value ? "is-active" : ""} onClick={() => { setCategory(value); setPage(1); }}>{value}</button>)}</div>
      {message && <p className="staff-feedback" role="status">{message}</p>}{error && <p className="account-form-error" role="alert">{error}</p>}
      {loading ? <p className="staff-empty" role="status">Loading inventory…</p> : error ? <p className="staff-empty">Use Refresh to try loading the inventory again.</p> : !filtered.length ? <div className="staff-empty"><AdminIcon name="search" /><h3>No inventory items found</h3><p>Try a different search or filter.</p></div> : <InventoryCards items={filtered.slice(offset, offset + 12)} disabled={Boolean(error)} onEdit={item => setDialog({ item })} onDelete={item => setDialog({ item, remove: true })} />}
      {!loading && !error && <div className="account-pagination"><p>{filtered.length ? `Showing ${offset + 1} to ${Math.min(offset + 12, filtered.length)} of ${filtered.length} entries` : "Showing 0 entries"}</p><nav aria-label="Inventory pagination"><button aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><AdminIcon name="chevron" /></button><span className="staff-current-page">{currentPage} / {pageCount}</span><button aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}><AdminIcon name="chevron" /></button></nav></div>}
    </section>
    {dialog && <InventoryDialog key={dialog.item?.id ?? "new"} {...dialog} scope="headlab" laboratory={laboratory === "All" ? "physics" : laboratory} onClose={() => setDialog(null)} onSaved={saved} />}
  </main>;
}
