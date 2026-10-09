"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminIcon from "@/components/admin/admin-icon";
import InventoryDialog from "./inventory-dialog";
import InventoryThumbnail from "./inventory-thumbnail";
import { laboratoryLabel, type StaffLaboratory } from "./config";
import { stockStatus, type InventoryItem } from "./types";
import "./staff.css";

const formatter = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const PAGE_SIZE = 10;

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
  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => inventory.filter(item => (status === "All" || stockStatus(item) === status) && `${item.name} ${item.category} ${item.kind}`.toLowerCase().includes(query)), [inventory, status, query]);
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
    <section className="account-panel">
      <header className="account-panel-heading"><div><h2>{lab} Inventory</h2><p>Add, edit, and remove laboratory inventory items.</p></div><div className="staff-panel-actions"><button className="admin-secondary-button" disabled={loading} onClick={load}>{loading ? "Loading..." : "Refresh"}</button><button className="admin-primary-button" disabled={loading || Boolean(error)} onClick={() => setDialog({})}><AdminIcon name="plus" />Add Inventory Item</button></div></header>
      <div className="account-toolbar"><label className="account-search"><span className="sr-only">Search inventory</span><AdminIcon name="search" /><input type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} placeholder="Search item name, category, or type..." /></label><select className="account-status-filter" aria-label="Filter by status" value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}><option>All</option>{["In Stock", "Low Stock", "Out of Stock", "Maintenance"].map(option => <option key={option}>{option}</option>)}</select></div>
      {message && <p className="staff-feedback" role="status">{message}</p>}{error && <p className="account-form-error" role="alert">{error}</p>}
      {loading ? <p role="status" className="staff-empty">Loading laboratory records...</p> : !count ? <div className="staff-empty"><AdminIcon name="search" /><h3>No inventory items found</h3><p>{query || status !== "All" ? "Try a different search or status filter." : "No records are available yet."}</p></div> : <div className="account-table-scroll staff-table-scroll"><table className="account-table staff-table staff-inventory-table"><thead><tr>{["#", "Item Name", "Category / Type", "Stock", "Status", "Last Updated", "Actions"].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{filtered.slice(offset, offset + PAGE_SIZE).map((item, index) => <tr key={item.id}>
        <td data-label="#">{offset + index + 1}</td><td data-label="Item Name"><div className="inventory-item-name"><InventoryThumbnail item={item} /><strong>{item.name}</strong></div></td><td data-label="Category / Type">{item.category}<small>{item.kind}</small></td><td data-label="Stock">{item.stock} {item.unit}</td><td data-label="Status"><span className={`staff-badge ${stockStatus(item) === "In Stock" ? "green" : ["Out of Stock", "Maintenance"].includes(stockStatus(item)) ? "red" : "amber"}`}>{stockStatus(item)}</span></td><td data-label="Last Updated">{formatter.format(new Date(item.updatedAt))}</td><td data-label="Actions"><div className="staff-row-actions"><button className="staff-edit-button" disabled={Boolean(error)} aria-label={`Edit ${item.name}`} onClick={() => setDialog({ item })}><AdminIcon name="edit" /></button><button className="staff-delete-button" disabled={Boolean(error)} aria-label={`Delete ${item.name}`} onClick={() => setDialog({ item, remove: true })}><AdminIcon name="trash" /></button></div></td>
      </tr>)}</tbody></table></div>}
      {!loading && <div className="account-pagination"><p>{count ? `Showing ${offset + 1} to ${Math.min(offset + PAGE_SIZE, count)} of ${count} entries` : "Showing 0 entries"}</p><nav aria-label="Records pagination"><button aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><AdminIcon name="chevron" /></button><span className="staff-current-page">{currentPage} / {pageCount}</span><button aria-label="Next page" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}><AdminIcon name="chevron" /></button></nav></div>}
    </section>
    <p className="staff-demo-note">Working prototype · Inventory and laboratory transactions share temporary server records and reset on restart.</p>
    {dialog && <InventoryDialog key={dialog.item?.id ?? "new"} {...dialog} laboratory={laboratory} onClose={() => setDialog(null)} onSaved={saved} />}
  </main>;
}
