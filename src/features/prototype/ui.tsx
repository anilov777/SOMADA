"use client";
import { useEffect, useRef, type ReactNode } from "react";
import AdminIcon from "@/components/admin/admin-icon";
import "./prototype.css";
export function Badge({ value }: { value: string }) {
  const tone = ["Approved", "Completed", "Cleared", "Replaced", "Returned"].includes(value) ? "green" : ["Rejected", "Lost", "Broken", "Open"].includes(value) ? "red" : ["Cancelled", "Consumed"].includes(value) ? "blue" : "amber";
  return <span className={`proto-badge ${tone}`}>{value}</span>;
}
export const date = (value: string) => new Date(value.includes("T") ? value : `${value}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
export const labLabel = (value: string) => value === "physics" ? "Physics Laboratory" : "Circuits Laboratory";
export function Modal({ title, subtitle, children, onClose, busy = false }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; busy?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="account-dialog proto-dialog" aria-labelledby="proto-dialog-title" onClose={onClose} onCancel={event => { if (busy) event.preventDefault(); }}><header className="account-dialog-heading"><div><h2 id="proto-dialog-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button type="button" className="admin-icon-button" disabled={busy} aria-label="Close dialog" onClick={() => ref.current?.close()}><AdminIcon name="close" /></button></header><div className="proto-dialog-body">{children}</div></dialog>;
}
export function Empty({ title, children }: { title: string; children: ReactNode }) { return <div className="proto-empty"><AdminIcon name="report" /><h3>{title}</h3><p>{children}</p></div>; }
export function Actions({ busy, onClose, label }: { busy: boolean; onClose: () => void; label: string }) { return <div className="account-dialog-actions"><button className="admin-secondary-button" type="button" disabled={busy} onClick={onClose}>Cancel</button><button type="submit" className="admin-primary-button" disabled={busy}>{busy ? "Saving..." : label}</button></div>; }
