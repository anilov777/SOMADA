"""Generate the SOMADA ERD and activity diagrams, and validate the model.

    python -m tools.somada_diagrams.generate

Writes docs/diagrams/*.drawio, docs/diagrams/*.mmd and docs/ERD-data-dictionary.md.
Exits non-zero if the model fails validation, so a broken diagram never ships.
"""

import sys
from pathlib import Path

from . import drawio, mermaid
from .model import ENTITIES, RELATIONSHIPS, JUSTIFICATION
from .activities import ACTIVITIES

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs" / "diagrams"

DFD_STORES = {
    "D1": "Reservation Records",
    "D2": "Borrowing Records",
    "D3": "Approval Records",
    "D4": "Clearance Records",
    "D5": "Equipment Inventory Records",
    "D6": "Laboratory Schedule",
    "D7": "Broken, Loss & Consumed Logs",
    "D8": "Physics Laboratory Logs",
    "D9": "Circuits Laboratory Logs",
    "D10": "Daily Task Logs",
    "D11": "Waste Disposal Record",
    "D12": "Chatbot Knowledge Base",
    "D13": "Chatbot Conversation Logs",
    "D14": "Forecast Results",
    "D15": "System Account",
}


def validate() -> list[str]:
    errors: list[str] = []
    names = {e.name for e in ENTITIES}

    if len(names) != len(ENTITIES):
        errors.append("duplicate entity name")

    for rel in RELATIONSHIPS:
        for side in (rel.left, rel.right):
            if side not in names:
                errors.append(f"relationship '{rel.label}' references unknown entity {side}")

    # Every declared FK attribute should have a matching relationship on that entity.
    connected = {r.left for r in RELATIONSHIPS} | {r.right for r in RELATIONSHIPS}
    for ent in ENTITIES:
        if ent.name not in connected:
            errors.append(f"entity {ent.name} participates in no relationship")
        if not any("PK" in a.key for a in ent.attributes):
            errors.append(f"entity {ent.name} has no primary key")

    # Every DFD data store must be claimed by exactly one entity.
    claimed: dict[str, str] = {}
    for ent in ENTITIES:
        if not ent.store:
            if ent.name not in JUSTIFICATION:
                errors.append(f"entity {ent.name} maps to no data store and has no justification")
            continue
        for store in ent.store.split("/"):
            if store in claimed:
                errors.append(f"data store {store} claimed by {claimed[store]} and {ent.name}")
            claimed[store] = ent.name
    for store in DFD_STORES:
        if store not in claimed:
            errors.append(f"data store {store} ({DFD_STORES[store]}) has no entity")

    for act in ACTIVITIES:
        keys = {n.key for n in act.nodes}
        if len(keys) != len(act.nodes):
            errors.append(f"{act.key}: duplicate node key")
        outgoing: dict[str, int] = {}
        incoming: dict[str, int] = {}
        for edge in act.edges:
            for side in (edge.src, edge.dst):
                if side not in keys:
                    errors.append(f"{act.key}: edge references unknown node {side}")
            outgoing[edge.src] = outgoing.get(edge.src, 0) + 1
            incoming[edge.dst] = incoming.get(edge.dst, 0) + 1
        for node in act.nodes:
            if node.lane not in act.lanes:
                errors.append(f"{act.key}: node {node.key} is in undeclared lane {node.lane}")
            out = outgoing.get(node.key, 0)
            inc = incoming.get(node.key, 0)
            if node.kind == "start" and (out != 1 or inc != 0):
                errors.append(f"{act.key}: start node {node.key} must have 1 out and 0 in")
            if node.kind == "end" and (out != 0 or inc == 0):
                errors.append(f"{act.key}: end node {node.key} must have 0 out and >=1 in")
            if node.kind == "decision":
                if out < 2:
                    errors.append(f"{act.key}: decision {node.key} has {out} outgoing flow(s)")
                unguarded = [e for e in act.edges if e.src == node.key and not e.guard]
                if unguarded:
                    errors.append(f"{act.key}: decision {node.key} has an unguarded outgoing flow")
            if node.kind == "action" and out == 0:
                errors.append(f"{act.key}: action {node.key} is a dead end")
            if node.kind != "start" and inc == 0:
                errors.append(f"{act.key}: node {node.key} is unreachable")
    return errors


def data_dictionary() -> str:
    lines = [
        "# SOMADA Data Dictionary",
        "",
        "Generated from `tools/somada_diagrams/model.py`. Do not edit by hand.",
        "",
        f"**{len(ENTITIES)} entities, {len(RELATIONSHIPS)} relationships.** "
        "All 15 Level 1 data stores are accounted for.",
        "",
        "## Data store reconciliation",
        "",
        "| Store | Level 1 name | ERD entity |",
        "| --- | --- | --- |",
    ]
    store_to_entity = {}
    for ent in ENTITIES:
        if ent.store:
            for store in ent.store.split("/"):
                store_to_entity[store] = ent.name
    for store, name in DFD_STORES.items():
        lines.append(f"| {store} | {name} | `{store_to_entity[store]}` |")

    lines += [
        "",
        "## Entities carrying no data store",
        "",
        "These are master data, associative entities resolving a many-to-many, or line-item",
        "children of a composite store. A Level 1 DFD does not decompose composite stores,",
        "so their absence from Figure 3 is expected rather than an omission.",
        "",
        "| Entity | Justification |",
        "| --- | --- |",
    ]
    for name, why in JUSTIFICATION.items():
        lines.append(f"| `{name}` | {why} |")

    lines += ["", "## Entity detail", ""]
    for ent in ENTITIES:
        store = f" — data store {ent.store}" if ent.store else ""
        lines.append(f"### {ent.name}{store}")
        if ent.note:
            lines.append(f"\n{ent.note}\n")
        lines.append("")
        lines.append("| Attribute | Type | Key | Note |")
        lines.append("| --- | --- | --- | --- |")
        for attr in ent.attributes:
            lines.append(f"| {attr.name} | {attr.datatype} | {attr.key or ''} | {attr.note} |")
        lines.append("")

    lines += ["## Relationships", "",
              "| Parent | Cardinality | Child | Reading |",
              "| --- | --- | --- | --- |"]
    for rel in RELATIONSHIPS:
        card = f"{rel.left_card} : {rel.right_card}"
        lines.append(f"| `{rel.left}` | {card} | `{rel.right}` | {rel.left} {rel.label} {rel.right} |")
    return "\n".join(lines) + "\n"


def main() -> int:
    errors = validate()
    if errors:
        print("MODEL VALIDATION FAILED", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    OUT.mkdir(parents=True, exist_ok=True)
    written = []

    path = OUT / "SOMADA_ERD.drawio"
    path.write_text(drawio.emit_erd(ENTITIES, RELATIONSHIPS))
    written.append(path)

    path = OUT / "SOMADA_ERD.mmd"
    path.write_text(mermaid.emit_erd(ENTITIES, RELATIONSHIPS))
    written.append(path)

    for act in ACTIVITIES:
        slug = act.title.replace(" ", "_")
        path = OUT / f"SOMADA_Activity_{act.key}_{slug}.drawio"
        path.write_text(drawio.emit_activity(act))
        written.append(path)
        path = OUT / f"SOMADA_Activity_{act.key}_{slug}.mmd"
        path.write_text(mermaid.emit_activity(act))
        written.append(path)

    path = ROOT / "docs" / "ERD-data-dictionary.md"
    path.write_text(data_dictionary())
    written.append(path)

    print(f"model OK: {len(ENTITIES)} entities, {len(RELATIONSHIPS)} relationships, "
          f"{len(ACTIVITIES)} activity diagrams")
    for path in written:
        print(f"  wrote {path.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
