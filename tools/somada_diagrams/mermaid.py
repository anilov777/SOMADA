"""Mermaid emitters — fast-review renderings of the same model.

The draw.io output is the deliverable that goes into the paper. These files exist so
the model can be read, diffed and corrected quickly without opening a diagram editor.
"""

import re

from .model import Entity, Relationship
from .activities import Activity

CARDINALITY = {
    ("1", "0..N"): "||--o{",
    ("1", "1..N"): "||--|{",
    ("1", "0..1"): "||--o|",
    ("1", "1"): "||--||",
    ("0..1", "0..N"): "|o--o{",
    ("0..1", "1..N"): "|o--|{",
    ("0..1", "0..1"): "|o--o|",
}


def _mtype(datatype: str) -> str:
    """Mermaid attribute types must be a single bare token."""
    token = re.sub(r"[(),\s]+", "_", datatype).strip("_")
    return token or "string"


def emit_erd(entities: list[Entity], relationships: list[Relationship]) -> str:
    lines = ["erDiagram"]
    for rel in relationships:
        link = CARDINALITY.get((rel.left_card, rel.right_card), "||--o{")
        lines.append(f'    {rel.left} {link} {rel.right} : "{rel.label}"')
    lines.append("")
    for ent in entities:
        lines.append(f"    {ent.name} {{")
        for attr in ent.attributes:
            key = f" {attr.key.replace(',', '')}" if attr.key else ""
            comment = f' "{attr.note}"' if attr.note else ""
            lines.append(f"        {_mtype(attr.datatype)} {attr.name}{key}{comment}")
        lines.append("    }")
    return "\n".join(lines) + "\n"


SHAPE = {
    "action": '{key}["{label}"]',
    "decision": '{key}{{"{label}"}}',
    "start": '{key}(("start"))',
    "end": '{key}(("end"))',
    "merge": '{key}{{" "}}',
}


def _nid(key: str) -> str:
    """Namespace node ids; bare `end` collides with Mermaid's subgraph terminator."""
    return f"n_{key}"


def emit_activity(act: Activity) -> str:
    lines = [f"%% {act.figure}: {act.title}", f"%% {act.note}", "flowchart TD"]
    by_lane: dict[str, list] = {}
    for node in act.nodes:
        by_lane.setdefault(node.lane, []).append(node)

    for i, lane in enumerate(act.lanes):
        lines.append(f'    subgraph lane{i}["{lane}"]')
        lines.append("    direction TB")
        for node in by_lane.get(lane, []):
            label = node.label.replace("\n", "<br/>") or " "
            lines.append("        " + SHAPE[node.kind].format(key=_nid(node.key), label=label))
        lines.append("    end")

    for edge in act.edges:
        if edge.guard:
            guard = edge.guard.replace("\n", " ").replace('"', "'")
            lines.append(f'    {_nid(edge.src)} -->|"{guard}"| {_nid(edge.dst)}')
        else:
            lines.append(f"    {_nid(edge.src)} --> {_nid(edge.dst)}")
    return "\n".join(lines) + "\n"
