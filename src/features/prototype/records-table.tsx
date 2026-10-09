"use client";
import { useId, type ReactNode } from "react";
import { Empty } from "./ui";

export default function RecordsTable({ headings, rows }: { headings: string[]; rows: { key: string; cells: ReactNode[] }[] }) {
  const id = useId();
  if (!rows.length) return <Empty title="No matching records">Records will appear here when the corresponding laboratory process is completed.</Empty>;
  return <div className="proto-table-scroll"><table className="proto-table proto-record-table" role="table">
    <thead role="rowgroup"><tr role="row">{headings.map((heading, index) => <th key={heading} id={`${id}-${index}`} scope="col" role="columnheader">{heading}</th>)}</tr></thead>
    <tbody role="rowgroup">{rows.map(row => <tr key={row.key} role="row">{row.cells.map((cell, index) => <td key={index} role="cell" headers={`${id}-${index}`} data-label={headings[index]}>{cell}</td>)}</tr>)}</tbody>
  </table></div>;
}
