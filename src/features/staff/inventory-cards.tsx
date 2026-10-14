import AdminIcon from "@/components/admin/admin-icon";
import InventoryThumbnail from "./inventory-thumbnail";
import { stockStatus, type InventoryItem } from "./types";
import { laboratoryLabel } from "./config";

export default function InventoryCards({ items, disabled = false, onEdit, onDelete }: { items: InventoryItem[]; disabled?: boolean; onEdit: (item: InventoryItem) => void; onDelete: (item: InventoryItem) => void }) {
  return <div className="inventory-card-grid">{items.map(item => <article key={item.id} className="inventory-card">
    <header><h3>{item.name}</h3><span className={`inventory-category ${item.laboratory}`}>{item.category}</span></header>
    <p>{laboratoryLabel(item.laboratory)} · {item.kind}</p>
    <div className="inventory-card-details"><div><span className={`inventory-stock-label ${stockStatus(item) === "In Stock" ? "" : "needs-attention"}`}>{stockStatus(item)}</span><p><strong>{item.stock}</strong> {item.unit}</p></div><InventoryThumbnail item={item} /></div>
    <div className="inventory-card-actions"><button type="button" className="admin-primary-button" disabled={disabled} aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}><AdminIcon name="edit" />Edit</button><button type="button" className="staff-delete-button" disabled={disabled} aria-label={`Delete ${item.name}`} onClick={() => onDelete(item)}><AdminIcon name="trash" /></button></div>
  </article>)}</div>;
}
