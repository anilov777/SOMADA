"""SOMADA system model: entities, relationships and activity flows.

Single source of truth for the Entity-Relationship Diagram (Section 4.3.3) and the
Activity Diagrams (Section 4.3.4) of the SOMADA capstone paper.

Every entity carries a `store` field reconciling it to the Level 1 Data Flow Diagram
data stores D1-D15. Entities with store=None are justified in `JUSTIFICATION`.
"""

from dataclasses import dataclass, field


@dataclass
class Attribute:
    name: str
    datatype: str
    key: str = ""          # "PK", "FK", "PK,FK" or ""
    note: str = ""

    @property
    def label(self) -> str:
        prefix = f"{self.key} " if self.key else ""
        return f"{prefix}{self.name}"


@dataclass
class Entity:
    name: str
    store: str | None       # "D5" etc., or None for entities with no DFD store
    group: str              # layout cluster
    attributes: list[Attribute] = field(default_factory=list)
    note: str = ""


@dataclass
class Relationship:
    left: str
    right: str
    label: str
    # cardinality read left -> right, e.g. ("1", "1..N")
    left_card: str = "1"
    right_card: str = "0..N"
    identifying: bool = False


# ---------------------------------------------------------------------------
# Entities
# ---------------------------------------------------------------------------

ENTITIES: list[Entity] = [
    # --- Master / reference data ------------------------------------------
    Entity("STUDENT", None, "master", [
        Attribute("student_id", "VARCHAR(11)", "PK", note="NU format, e.g. 2025-1033414"),
        Attribute("last_name", "VARCHAR(60)"),
        Attribute("first_name", "VARCHAR(60)"),
        Attribute("middle_initial", "CHAR(1)"),
        Attribute("program", "VARCHAR(40)"),
        Attribute("year_section", "VARCHAR(20)"),
        Attribute("nu_email", "VARCHAR(80)"),
        Attribute("first_recorded_at", "DATETIME"),
    ], note="No login and no registrar integration. The row is created the first time the "
            "student enters a valid NU student number; the number is the natural key."),

    Entity("FACULTY", None, "master", [
        Attribute("faculty_id", "VARCHAR(11)", "PK", note="NU faculty ID number"),
        Attribute("last_name", "VARCHAR(60)"),
        Attribute("first_name", "VARCHAR(60)"),
        Attribute("nu_email", "VARCHAR(80)"),
        Attribute("school_department", "VARCHAR(60)"),
        Attribute("faculty_role", "ENUM", note="Professor | Dean"),
        Attribute("first_recorded_at", "DATETIME"),
    ], note="Self-populating on first valid faculty ID, as for STUDENT. No login. "
            "faculty_role carries the Dean actor rather than a separate entity."),

    Entity("SYSTEM_ACCOUNT", "D15", "master", [
        Attribute("account_id", "INT", "PK"),
        Attribute("username", "VARCHAR(40)"),
        Attribute("nu_email", "VARCHAR(80)"),
        Attribute("password_hash", "VARCHAR(255)"),
        Attribute("full_name", "VARCHAR(120)"),
        Attribute("account_role", "ENUM"),
        Attribute("reset_token", "VARCHAR(64)"),
        Attribute("reset_token_expires_at", "DATETIME"),
        Attribute("remember_token", "VARCHAR(64)"),
        Attribute("is_active", "BOOLEAN"),
        Attribute("last_login_at", "DATETIME"),
    ], note="Exactly one row: the Physics and Circuits Laboratory Head (Section 1.5.4, "
            "Table 30). Reset and remember fields carry Figures 15 and 16."),

    Entity("LABORATORY_ROOM", None, "master", [
        Attribute("room_id", "INT", "PK"),
        Attribute("room_name", "VARCHAR(60)"),
        Attribute("room_code", "VARCHAR(20)"),
        Attribute("laboratory_type", "ENUM"),
        Attribute("capacity", "INT"),
    ], note="Discriminates the Physics (D8) and Circuits (D9) usage logs."),

    Entity("SUBJECT", None, "master", [
        Attribute("subject_code", "VARCHAR(15)", "PK"),
        Attribute("subject_title", "VARCHAR(120)"),
        Attribute("school_department", "VARCHAR(60)"),
    ]),

    Entity("TERM", None, "master", [
        Attribute("term_id", "INT", "PK"),
        Attribute("school_year", "VARCHAR(9)"),
        Attribute("term_no", "TINYINT"),
        Attribute("start_date", "DATE"),
        Attribute("end_date", "DATE"),
    ], note="Supplies the session horizon required by Table 21 and Table 25."),

    Entity("ITEM_CATEGORY", None, "inventory", [
        Attribute("category_id", "INT", "PK"),
        Attribute("category_name", "VARCHAR(60)"),
        Attribute("room_id", "INT", "FK"),
        Attribute("description", "VARCHAR(200)"),
    ], note="Separated from item_type so the equipment/consumable rule is enforceable."),

    Entity("ITEM", "D5", "inventory", [
        Attribute("item_id", "INT", "PK"),
        Attribute("item_name", "VARCHAR(120)"),
        Attribute("description", "VARCHAR(200)"),
        Attribute("category_id", "INT", "FK"),
        Attribute("room_id", "INT", "FK"),
        Attribute("item_type", "ENUM", note="Equipment | Consumable"),
        Attribute("unit_of_measure", "VARCHAR(20)"),
        Attribute("qty_existing", "INT"),
        Attribute("qty_available", "INT"),
        Attribute("qty_in_use", "INT"),
        Attribute("qty_reserved", "INT"),
        Attribute("reorder_level", "INT"),
        Attribute("condition_status", "ENUM"),
        Attribute("updated_by_account_id", "INT", "FK"),
        Attribute("updated_at", "DATETIME"),
    ], note="Quantity-based, not per-unit: Section IV records that per-unit item identifiers "
            "were replaced with quantity tracking, so there is no ITEM_UNIT entity. "
            "item_type bars Consumed on equipment (Backlog 12, Table 17)."),

    Entity("SCHEDULE_BLOCK", "D6", "schedule", [
        Attribute("block_id", "INT", "PK"),
        Attribute("room_id", "INT", "FK"),
        Attribute("term_id", "INT", "FK"),
        Attribute("subject_code", "VARCHAR(15)", "FK"),
        Attribute("faculty_id", "VARCHAR(11)", "FK"),
        Attribute("day_of_week", "ENUM"),
        Attribute("start_time", "TIME"),
        Attribute("end_time", "TIME"),
        Attribute("block_status", "ENUM", note="Laboratory | Lecture | Vacant"),
        Attribute("section", "VARCHAR(20)"),
    ], note="The Dean's term schedule. Vacant blocks feed out-of-schedule filing."),

    # --- Request chain ------------------------------------------------------
    Entity("SERVICE_REQUEST", "D1", "request", [
        Attribute("request_id", "VARCHAR(15)", "PK"),
        Attribute("term_id", "INT", "FK"),
        Attribute("room_id", "INT", "FK"),
        Attribute("subject_code", "VARCHAR(15)", "FK"),
        Attribute("requester_type", "ENUM", note="Student | Faculty"),
        Attribute("requester_student_id", "VARCHAR(11)", "FK"),
        Attribute("requester_faculty_id", "VARCHAR(11)", "FK"),
        Attribute("approver_faculty_id", "VARCHAR(11)", "FK"),
        Attribute("year_section", "VARCHAR(20)"),
        Attribute("school_department", "VARCHAR(60)"),
        Attribute("request_basis", "ENUM", note="On-Schedule | Out-of-Schedule"),
        Attribute("request_type", "ENUM", note="Whole-Term | One-Time"),
        Attribute("usage_type", "ENUM", note="Facility-Only | Laboratory-Use"),
        Attribute("date_filed", "DATETIME"),
        Attribute("request_status", "ENUM"),
        Attribute("remarks", "VARCHAR(255)"),
    ], note="Status domain: Pending | Approved | Declined | Ongoing | Completed. Every value "
            "is traceable to Section 1.5.1, Table 15 or Table 17."),

    Entity("REQUEST_GROUP_MEMBER", None, "request", [
        Attribute("request_id", "VARCHAR(15)", "PK,FK"),
        Attribute("student_id", "VARCHAR(11)", "PK,FK"),
        Attribute("member_role", "ENUM", note="Leader | Member"),
    ], note="The group DECLARED at filing (Section 1.5.1, Table 14 step 5). "
            "Resolves SERVICE_REQUEST : STUDENT M:N."),

    Entity("REQUEST_ITEM", None, "request", [
        Attribute("request_item_id", "INT", "PK"),
        Attribute("request_id", "VARCHAR(15)", "FK"),
        Attribute("item_id", "INT", "FK"),
        Attribute("qty_requested", "INT"),
        Attribute("unit", "VARCHAR(20)"),
        Attribute("remarks", "VARCHAR(200)"),
    ]),

    Entity("REQUEST_CHEMICAL", None, "request", [
        Attribute("request_chemical_id", "INT", "PK"),
        Attribute("request_id", "VARCHAR(15)", "FK"),
        Attribute("description", "VARCHAR(200)"),
        Attribute("quantity", "DECIMAL(8,2)"),
        Attribute("unit", "VARCHAR(20)"),
    ], note="Models the free-text Chemicals/Reagents block on SR Form 3."),

    Entity("APPROVAL", "D3", "request", [
        Attribute("approval_id", "INT", "PK"),
        Attribute("request_id", "VARCHAR(15)", "FK"),
        Attribute("approver_faculty_id", "VARCHAR(11)", "FK"),
        Attribute("approver_email", "VARCHAR(80)"),
        Attribute("confirmation_token", "VARCHAR(64)"),
        Attribute("token_issued_at", "DATETIME"),
        Attribute("token_expires_at", "DATETIME"),
        Attribute("token_used_at", "DATETIME"),
        Attribute("decision", "ENUM", note="Approved | Declined | Unanswered"),
        Attribute("decided_at", "DATETIME"),
        Attribute("escalated_to_dean", "BOOLEAN"),
    ], note="1..N per request: expired or reissued tokens each write a row (Table 15)."),

    Entity("LAB_SESSION", None, "request", [
        Attribute("lab_session_id", "INT", "PK"),
        Attribute("request_id", "VARCHAR(15)", "FK"),
        Attribute("room_id", "INT", "FK"),
        Attribute("block_id", "INT", "FK", note="NULL for out-of-schedule"),
        Attribute("session_date", "DATE"),
        Attribute("start_time", "TIME"),
        Attribute("end_time", "TIME"),
        Attribute("session_status", "ENUM"),
    ], note="One row per dated occurrence of a request. Whole-term request -> N rows. "
            "Named LAB_SESSION, not SESSION, to avoid collision with the login session "
            "established by Process 10.3 and shown on the context diagram."),

    # --- Issuance and return ------------------------------------------------
    Entity("BORROWING_RECORD", "D2", "issuance", [
        Attribute("borrowing_id", "VARCHAR(15)", "PK", note="e.g. BR-2026-0001"),
        Attribute("lab_session_id", "INT", "FK"),
        Attribute("request_id", "VARCHAR(15)", "FK"),
        Attribute("supervising_faculty_id", "VARCHAR(11)", "FK"),
        Attribute("issued_by_account_id", "INT", "FK"),
        Attribute("date_issued", "DATETIME"),
        Attribute("date_returned", "DATETIME"),
        Attribute("borrowing_status", "ENUM"),
        Attribute("slip_printed", "BOOLEAN"),
        Attribute("remarks", "VARCHAR(255)"),
    ]),

    Entity("BORROWING_GROUP_MEMBER", None, "issuance", [
        Attribute("borrowing_id", "VARCHAR(15)", "PK,FK"),
        Attribute("student_id", "VARCHAR(11)", "PK,FK"),
        Attribute("member_role", "ENUM", note="Leader | Member"),
        Attribute("recorded_at", "DATETIME"),
    ], note="The group CONFIRMED at issuance. Process 3.3 receives Group Member ID from the "
            "laboratory head, and Table 18 makes the borrowing record the source of the "
            "accountable member. Clearance is raised along this entity, not the declared one."),

    Entity("BORROWING_ITEM", None, "issuance", [
        Attribute("borrowing_item_id", "INT", "PK"),
        Attribute("borrowing_id", "VARCHAR(15)", "FK"),
        Attribute("item_id", "INT", "FK"),
        Attribute("qty_issued", "INT"),
        Attribute("qty_returned", "INT"),
        Attribute("qty_consumed", "INT"),
        Attribute("qty_broken", "INT"),
        Attribute("qty_lost", "INT"),
        Attribute("unit", "VARCHAR(20)"),
        Attribute("remarks", "VARCHAR(200)"),
    ], note="Reconciliation row of Table 17. qty_consumed = 0 where item_type = Equipment."),

    Entity("BLC_LOG", "D7", "issuance", [
        Attribute("blc_id", "INT", "PK"),
        Attribute("borrowing_item_id", "INT", "FK", note="NULL on a manual adjustment"),
        Attribute("item_id", "INT", "FK"),
        Attribute("lab_session_id", "INT", "FK", note="NULL on a manual adjustment"),
        Attribute("accountable_student_id", "VARCHAR(11)", "FK"),
        Attribute("supervising_faculty_id", "VARCHAR(11)", "FK"),
        Attribute("log_type", "ENUM", note="Broken | Loss | Consumed"),
        Attribute("quantity", "INT"),
        Attribute("unit", "VARCHAR(20)"),
        Attribute("log_date", "DATE"),
        Attribute("entry_source", "ENUM", note="Derived | Manual"),
        Attribute("recorded_by_account_id", "INT", "FK"),
        Attribute("remarks", "VARCHAR(200)"),
    ], note="Carries the student, not only the professor (Gap 03). Process 3.9 writes the "
            "derived rows arising from a return; Process 6.2 writes manual adjustments for "
            "loss outside a borrowing transaction, where both foreign keys are null. "
            "Symmetric with LAB_USAGE_LOG."),

    # --- Clearance ----------------------------------------------------------
    Entity("CLEARANCE", "D4", "clearance", [
        Attribute("clearance_id", "VARCHAR(15)", "PK"),
        Attribute("borrowing_id", "VARCHAR(15)", "FK"),
        Attribute("student_id", "VARCHAR(11)", "FK"),
        Attribute("subject_code", "VARCHAR(15)", "FK"),
        Attribute("supervising_faculty_id", "VARCHAR(11)", "FK"),
        Attribute("year_section", "VARCHAR(20)"),
        Attribute("form_no", "VARCHAR(30)"),
        Attribute("date_issued", "DATE"),
        Attribute("clearance_status", "ENUM", note="Pending | Replaced | Cleared"),
        Attribute("date_settled", "DATE"),
        Attribute("issued_by_account_id", "INT", "FK"),
        Attribute("remarks", "VARCHAR(255)"),
    ], note="One per accountable student, never per group (Table 18)."),

    Entity("CLEARANCE_ITEM", None, "clearance", [
        Attribute("clearance_item_id", "INT", "PK"),
        Attribute("clearance_id", "VARCHAR(15)", "FK"),
        Attribute("blc_id", "INT", "FK"),
        Attribute("item_id", "INT", "FK"),
        Attribute("quantity", "INT"),
        Attribute("unit", "VARCHAR(20)"),
        Attribute("settlement_type", "ENUM", note="Replaced | Cleared | Outstanding"),
        Attribute("remarks", "VARCHAR(200)"),
    ]),

    # --- Disposal and logs --------------------------------------------------
    Entity("WASTE_DISPOSAL", "D11", "logs", [
        Attribute("disposal_id", "INT", "PK"),
        Attribute("disposal_no", "VARCHAR(20)", note="searchable reference, Figure 37"),
        Attribute("item_id", "INT", "FK"),
        Attribute("blc_id", "INT", "FK"),
        Attribute("quantity", "INT"),
        Attribute("unit", "VARCHAR(20)"),
        Attribute("reason", "VARCHAR(200)"),
        Attribute("waste_class", "ENUM", note="General | Hazardous"),
        Attribute("waste_type", "VARCHAR(60)"),
        Attribute("disposal_method", "VARCHAR(60)"),
        Attribute("disposal_status", "ENUM"),
        Attribute("disposal_date", "DATE"),
        Attribute("disposed_by_account_id", "INT", "FK"),
    ], note="disposal_no, waste_type, disposal_method and disposal_status are taken from "
            "the Figure 37 screen description."),

    Entity("LAB_USAGE_LOG", "D8/D9", "logs", [
        Attribute("usage_log_id", "INT", "PK"),
        Attribute("room_id", "INT", "FK"),
        Attribute("lab_session_id", "INT", "FK", note="NULL on a manual adjustment"),
        Attribute("subject_code", "VARCHAR(15)", "FK"),
        Attribute("faculty_id", "VARCHAR(11)", "FK"),
        Attribute("log_date", "DATE"),
        Attribute("particulars", "VARCHAR(200)"),
        Attribute("quantity", "INT"),
        Attribute("unit", "VARCHAR(20)"),
        Attribute("entry_source", "ENUM", note="Derived | Manual"),
        Attribute("recorded_by_account_id", "INT", "FK"),
    ], note="One entity for D8 and D9; room_id discriminates Physics from Circuits. Rows are "
            "generated from LAB_SESSION and BORROWING_ITEM when a session closes, satisfying "
            "Gap 05. Processes 6.3 and 6.4 remain as the manual-adjustment path for laboratory "
            "activity with no borrowing transaction, where lab_session_id is null."),

    Entity("DAILY_TASK_LOG", "D10", "logs", [
        Attribute("task_log_id", "INT", "PK"),
        Attribute("account_id", "INT", "FK"),
        Attribute("log_date", "DATE", note="UNIQUE - one entry per date"),
        Attribute("work_availability", "ENUM", note="On-Site | WFH | Day-Off | Leave"),
        Attribute("sessions_completed", "INT"),
        Attribute("inquiries_handled", "INT"),
        Attribute("is_late", "BOOLEAN"),
        Attribute("remarks", "VARCHAR(255)"),
    ]),

    # --- Artificial intelligence -------------------------------------------
    Entity("FORECAST_RESULT", "D14", "ai", [
        Attribute("forecast_id", "INT", "PK"),
        Attribute("item_id", "INT", "FK"),
        Attribute("term_id", "INT", "FK"),
        Attribute("run_date", "DATETIME"),
        Attribute("consumption_rate", "DECIMAL(8,3)"),
        Attribute("reorder_point", "INT"),
        Attribute("sessions_remaining", "INT"),
        Attribute("projected_depletion_date", "DATE"),
        Attribute("confidence_level", "ENUM", note="Indicative | Reliable"),
        Attribute("alert_raised", "BOOLEAN"),
    ]),

    Entity("CHATBOT_KB", "D12", "ai", [
        Attribute("kb_id", "INT", "PK"),
        Attribute("topic", "VARCHAR(120)"),
        Attribute("content", "TEXT"),
        Attribute("source_entity", "VARCHAR(40)"),
        Attribute("last_synced_at", "DATETIME"),
        Attribute("is_active", "BOOLEAN"),
    ]),

    Entity("CHATBOT_CONVERSATION_LOG", "D13", "ai", [
        Attribute("conversation_log_id", "INT", "PK"),
        Attribute("kb_id", "INT", "FK"),
        Attribute("student_id", "VARCHAR(11)", "FK"),
        Attribute("faculty_id", "VARCHAR(11)", "FK"),
        Attribute("verified_user_type", "ENUM"),
        Attribute("question_text", "TEXT"),
        Attribute("answer_text", "TEXT"),
        Attribute("asked_at", "DATETIME"),
        Attribute("was_answered", "BOOLEAN"),
        Attribute("fallback_reason", "VARCHAR(120)"),
    ]),
]


# ---------------------------------------------------------------------------
# Relationships
# ---------------------------------------------------------------------------

RELATIONSHIPS: list[Relationship] = [
    Relationship("ITEM_CATEGORY", "ITEM", "classifies", "1", "0..N"),
    Relationship("LABORATORY_ROOM", "ITEM", "stores", "1", "0..N"),
    Relationship("LABORATORY_ROOM", "ITEM_CATEGORY", "scopes", "1", "0..N"),
    Relationship("SYSTEM_ACCOUNT", "ITEM", "maintains", "1", "0..N"),

    Relationship("LABORATORY_ROOM", "SCHEDULE_BLOCK", "is scheduled in", "1", "0..N"),
    Relationship("TERM", "SCHEDULE_BLOCK", "governs", "1", "1..N"),
    Relationship("SUBJECT", "SCHEDULE_BLOCK", "is taught in", "0..1", "0..N"),
    Relationship("FACULTY", "SCHEDULE_BLOCK", "is assigned to", "0..1", "0..N"),

    Relationship("STUDENT", "SERVICE_REQUEST", "files", "0..1", "0..N"),
    Relationship("FACULTY", "SERVICE_REQUEST", "files", "0..1", "0..N"),
    Relationship("FACULTY", "SERVICE_REQUEST", "approves", "1", "0..N"),
    Relationship("SUBJECT", "SERVICE_REQUEST", "is subject of", "1", "0..N"),
    Relationship("LABORATORY_ROOM", "SERVICE_REQUEST", "is requested for", "1", "0..N"),
    Relationship("TERM", "SERVICE_REQUEST", "contains", "1", "0..N"),

    Relationship("SERVICE_REQUEST", "REQUEST_GROUP_MEMBER", "names", "1", "0..N", True),
    Relationship("STUDENT", "REQUEST_GROUP_MEMBER", "is listed in", "1", "0..N", True),
    Relationship("SERVICE_REQUEST", "REQUEST_ITEM", "lists", "1", "0..N", True),
    Relationship("ITEM", "REQUEST_ITEM", "is requested as", "1", "0..N"),
    Relationship("SERVICE_REQUEST", "REQUEST_CHEMICAL", "lists", "1", "0..N", True),
    Relationship("SERVICE_REQUEST", "APPROVAL", "is decided by", "1", "1..N", True),
    Relationship("FACULTY", "APPROVAL", "issues", "1", "0..N"),

    Relationship("SERVICE_REQUEST", "LAB_SESSION", "schedules", "1", "1..N", True),
    Relationship("SCHEDULE_BLOCK", "LAB_SESSION", "is occupied by", "0..1", "0..N"),
    Relationship("LABORATORY_ROOM", "LAB_SESSION", "hosts", "1", "0..N"),

    Relationship("LAB_SESSION", "BORROWING_RECORD", "issues", "1", "0..1", True),
    Relationship("FACULTY", "BORROWING_RECORD", "supervises", "1", "0..N"),
    Relationship("SYSTEM_ACCOUNT", "BORROWING_RECORD", "records", "1", "0..N"),
    Relationship("BORROWING_RECORD", "BORROWING_ITEM", "itemises", "1", "1..N", True),
    Relationship("ITEM", "BORROWING_ITEM", "is issued as", "1", "0..N"),
    Relationship("BORROWING_RECORD", "BORROWING_GROUP_MEMBER", "confirms", "1", "0..N", True),
    Relationship("STUDENT", "BORROWING_GROUP_MEMBER", "is accountable in", "1", "0..N", True),

    Relationship("BORROWING_ITEM", "BLC_LOG", "results in", "0..1", "0..N"),
    Relationship("ITEM", "BLC_LOG", "is logged as", "1", "0..N"),
    Relationship("STUDENT", "BLC_LOG", "is accountable for", "0..1", "0..N"),
    Relationship("LAB_SESSION", "BLC_LOG", "occurs in", "0..1", "0..N"),

    Relationship("BORROWING_RECORD", "CLEARANCE", "raises", "1", "0..N"),
    Relationship("STUDENT", "CLEARANCE", "is issued", "1", "0..N"),
    Relationship("CLEARANCE", "CLEARANCE_ITEM", "itemises", "1", "1..N", True),
    Relationship("BLC_LOG", "CLEARANCE_ITEM", "is settled by", "0..1", "0..N"),
    Relationship("ITEM", "CLEARANCE_ITEM", "covers", "1", "0..N"),

    Relationship("ITEM", "WASTE_DISPOSAL", "is withdrawn as", "1", "0..N"),
    Relationship("BLC_LOG", "WASTE_DISPOSAL", "sources", "0..1", "0..N"),
    Relationship("SYSTEM_ACCOUNT", "WASTE_DISPOSAL", "logs", "1", "0..N"),

    Relationship("LAB_SESSION", "LAB_USAGE_LOG", "generates", "1", "0..N"),
    Relationship("LABORATORY_ROOM", "LAB_USAGE_LOG", "partitions", "1", "0..N"),
    Relationship("SYSTEM_ACCOUNT", "DAILY_TASK_LOG", "submits", "1", "0..N"),

    Relationship("ITEM", "FORECAST_RESULT", "is forecast for", "1", "0..N"),
    Relationship("TERM", "FORECAST_RESULT", "bounds", "1", "0..N"),
    Relationship("CHATBOT_KB", "CHATBOT_CONVERSATION_LOG", "grounds", "0..1", "0..N"),
    Relationship("STUDENT", "CHATBOT_CONVERSATION_LOG", "queries", "0..1", "0..N"),
    Relationship("FACULTY", "CHATBOT_CONVERSATION_LOG", "queries", "0..1", "0..N"),
]


# Entities that are not Level 1 data stores, and why the panel should accept them.
JUSTIFICATION = {
    "STUDENT": "Master data. Gap 02 and Backlog 02/03 require accountability by named student.",
    "FACULTY": "Master data. Supplies requester, approver and supervising roles; role attribute covers the Dean actor.",
    "LABORATORY_ROOM": "Master data. Discriminates D8 from D9 and scopes schedule, request and inventory.",
    "SUBJECT": "Master data. Appears on the request form, clearance form and schedule grid.",
    "TERM": "Master data. Supplies the horizon required by Table 21 (sessions remaining) and Table 25.",
    "ITEM_CATEGORY": "Master data. Separates category from item_type so the equipment/consumable rule is enforceable.",
    "REQUEST_GROUP_MEMBER": "Associative entity resolving SERVICE_REQUEST : STUDENT M:N. "
                            "Holds the group declared at filing (Section 1.5.1, Table 14).",
    "BORROWING_GROUP_MEMBER": "Associative entity resolving BORROWING_RECORD : STUDENT M:N. "
                              "Holds the group confirmed at issuance, which Process 3.3 and "
                              "Table 18 make the source of the accountable member.",
    "REQUEST_ITEM": "Line items of the composite D1 record.",
    "REQUEST_CHEMICAL": "Line items of the composite D1 record; models SR Form 3 Chemicals/Reagents.",
    "LAB_SESSION": "Occurrence entity. Without it a whole-term request cannot be conflict-checked, "
               "counted, or completed per session (Section 1.5.2, Tables 17 and 21).",
    "BORROWING_ITEM": "Line items of the composite D2 record; holds the Table 17 reconciliation.",
    "CLEARANCE_ITEM": "Line items of the composite D4 record; the Clearance screen shows Items(n).",
}
