"""draw.io (diagrams.net) emitters.

Produces .drawio files with explicit geometry so the output opens laid out rather
than piled at the origin. Regenerate after editing model.py / activities.py; do not
hand-edit the XML.
"""

from xml.sax.saxutils import escape

from .model import Entity, Relationship
from .activities import Activity

# --- ERD geometry -----------------------------------------------------------
ENT_W = 275
HEADER_H = 30
ATTR_H = 22
COL_W = 400
GROUP_GAP = 45

GROUP_COLUMN = {
    "master": 0,
    "inventory": 1,
    "schedule": 1,
    "request": 2,
    "issuance": 3,
    "clearance": 4,
    "logs": 5,
    "ai": 6,
}
GROUP_ORDER = ["master", "inventory", "schedule", "request",
               "issuance", "clearance", "logs", "ai"]

GROUP_FILL = {
    "master": "#dae8fc",
    "inventory": "#d5e8d4",
    "schedule": "#d5e8d4",
    "request": "#ffe6cc",
    "issuance": "#ffe6cc",
    "clearance": "#f8cecc",
    "logs": "#f8cecc",
    "ai": "#e1d5e7",
}
GROUP_STROKE = {
    "master": "#6c8ebf",
    "inventory": "#82b366",
    "schedule": "#82b366",
    "request": "#d79b00",
    "issuance": "#d79b00",
    "clearance": "#b85450",
    "logs": "#b85450",
    "ai": "#9673a6",
}

ENTITY_STYLE = (
    "swimlane;fontStyle=1;align=center;verticalAlign=middle;childLayout=stackLayout;"
    "horizontal=1;startSize={hdr};horizontalStack=0;resizeParent=1;resizeParentMax=0;"
    "html=1;whiteSpace=wrap;fillColor={fill};strokeColor={stroke};fontSize=13;"
)
ATTR_STYLE = (
    "text;strokeColor=none;fillColor=none;align=left;verticalAlign=middle;"
    "spacingLeft=6;spacingRight=6;overflow=hidden;rotatable=0;points=[[0,0.5],[1,0.5]];"
    "portConstraint=eastwest;whiteSpace=wrap;html=1;fontSize=11;"
)

CARD_ARROW = {
    "1": "ERmandOne",
    "0..1": "ERzeroToOne",
    "0..N": "ERzeroToMany",
    "1..N": "ERoneToMany",
    "N": "ERmany",
}


def _cell(cid, value, style, parent, x, y, w, h, vertex=True):
    return (
        f'        <mxCell id="{cid}" value="{escape(str(value))}" style="{escape(style)}" '
        f'vertex="1" parent="{parent}">\n'
        f'          <mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry" />\n'
        f'        </mxCell>\n'
    )


def _wrap(name, body, page_w=1600, page_h=1200):
    return (
        f'<mxfile host="somada-generator" type="device">\n'
        f'  <diagram name="{escape(name)}" id="{escape(name.replace(" ", "-"))}">\n'
        f'    <mxGraphModel dx="1422" dy="800" grid="1" gridSize="10" guides="1" tooltips="1" '
        f'connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="{page_w}" '
        f'pageHeight="{page_h}" math="0" shadow="0">\n'
        f'      <root>\n'
        f'        <mxCell id="0" />\n'
        f'        <mxCell id="1" parent="0" />\n'
        f'{body}'
        f'      </root>\n'
        f'    </mxGraphModel>\n'
        f'  </diagram>\n'
        f'</mxfile>\n'
    )


def emit_erd(entities: list[Entity], relationships: list[Relationship]) -> str:
    by_group: dict[str, list[Entity]] = {}
    for e in entities:
        by_group.setdefault(e.group, []).append(e)

    positions: dict[str, tuple[int, int, int, int]] = {}
    col_cursor: dict[int, int] = {}
    body = ""

    for group in GROUP_ORDER:
        for ent in by_group.get(group, []):
            col = GROUP_COLUMN[group]
            y = col_cursor.get(col, 60)
            x = 40 + col * COL_W
            h = HEADER_H + ATTR_H * len(ent.attributes)

            title = ent.name if not ent.store else f"{ent.name}  [{ent.store}]"
            style = ENTITY_STYLE.format(
                hdr=HEADER_H, fill=GROUP_FILL[group], stroke=GROUP_STROKE[group])
            body += _cell(ent.name, title, style, "1", x, y, ENT_W, h)

            for i, attr in enumerate(ent.attributes):
                label = attr.label
                if attr.datatype:
                    label = f"{label} : {attr.datatype}"
                body += _cell(f"{ent.name}.{attr.name}", label, ATTR_STYLE,
                              ent.name, 0, HEADER_H + i * ATTR_H, ENT_W, ATTR_H)

            positions[ent.name] = (x, y, ENT_W, h)
            col_cursor[col] = y + h + GROUP_GAP

    for idx, rel in enumerate(relationships):
        start = CARD_ARROW.get(rel.left_card, "ERmandOne")
        end = CARD_ARROW.get(rel.right_card, "ERzeroToMany")
        dashed = "0" if rel.identifying else "1"
        style = (
            f"edgeStyle=entityRelationEdgeStyle;rounded=0;html=1;fontSize=10;"
            f"exitX=1;exitY=0.5;entryX=0;entryY=0.5;"
            f"startArrow={start};startFill=0;endArrow={end};endFill=0;dashed={dashed};"
            f"strokeColor=#4d4d4d;labelBackgroundColor=#ffffff;"
        )
        body += (
            f'        <mxCell id="rel{idx}" value="{escape(rel.label)}" '
            f'style="{escape(style)}" edge="1" parent="1" '
            f'source="{escape(rel.left)}" target="{escape(rel.right)}">\n'
            f'          <mxGeometry relative="1" as="geometry" />\n'
            f'        </mxCell>\n'
        )

    max_x = max(p[0] + p[2] for p in positions.values()) + 80
    max_y = max(p[1] + p[3] for p in positions.values()) + 80
    return _wrap("SOMADA Entity Relationship Diagram", body, max_x, max_y)


# --- Activity geometry ------------------------------------------------------
LANE_W = 600
ROW_H = 100
TOP = 70
OFF_W = 185

SHAPES = {
    "action": ("rounded=1;whiteSpace=wrap;html=1;arcSize=25;fillColor=#ffffff;"
               "strokeColor=#333333;fontSize=12;verticalAlign=middle;", 210, 60),
    "decision": ("rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;"
                 "fontSize=11;verticalAlign=middle;", 200, 84),
    "start": ("ellipse;html=1;fillColor=#000000;strokeColor=#000000;", 34, 34),
    "end": ("ellipse;html=1;shape=endState;fillColor=#000000;strokeColor=#000000;", 34, 34),
    "merge": ("rhombus;whiteSpace=wrap;html=1;fillColor=#fff2cc;strokeColor=#d6b656;", 34, 34),
}

LANE_STYLE = ("swimlane;html=1;startSize=44;horizontal=1;fillColor=#f7f7f7;"
              "strokeColor=#7f7f7f;fontStyle=1;fontSize=15;swimlaneFillColor=#fbfbfb;"
              "collapsible=0;")


def emit_activity(act: Activity) -> str:
    lane_index = {lane: i for i, lane in enumerate(act.lanes)}
    max_row = max(n.row for n in act.nodes)
    height = TOP + (max_row + 1) * ROW_H + 60
    body = ""

    for lane, i in lane_index.items():
        body += _cell(f"lane{i}", lane, LANE_STYLE, "1", i * LANE_W, 0, LANE_W, height)

    for node in act.nodes:
        style, w, h = SHAPES[node.kind]
        lane_x = lane_index[node.lane] * LANE_W
        cx = lane_x + LANE_W / 2 + node.offset * OFF_W
        x = int(cx - w / 2)
        y = int(TOP + node.row * ROW_H)
        label = node.label.replace("\n", "&#10;")
        body += (
            f'        <mxCell id="{act.key}_{node.key}" value="{escape(label)}" '
            f'style="{escape(style)}" vertex="1" parent="1">\n'
            f'          <mxGeometry x="{x}" y="{y}" width="{w}" height="{h}" as="geometry" />\n'
            f'        </mxCell>\n'
        )

    edge_style = ("edgeStyle=orthogonalEdgeStyle;rounded=1;html=1;fontSize=11;"
                  "endArrow=blockThin;endFill=1;strokeColor=#333333;"
                  "labelBackgroundColor=#ffffff;jettySize=auto;orthogonalLoop=1;")
    for idx, edge in enumerate(act.edges):
        label = edge.guard.replace("\n", "&#10;")
        label = f"[{label}]" if label else ""
        body += (
            f'        <mxCell id="{act.key}_e{idx}" value="{escape(label)}" '
            f'style="{escape(edge_style)}" edge="1" parent="1" '
            f'source="{act.key}_{edge.src}" target="{act.key}_{edge.dst}">\n'
            f'          <mxGeometry relative="1" as="geometry" />\n'
            f'        </mxCell>\n'
        )

    width = len(act.lanes) * LANE_W + 40
    return _wrap(f"{act.figure} - {act.title}", body, width, height)
