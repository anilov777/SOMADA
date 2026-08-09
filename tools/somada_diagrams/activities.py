"""Activity diagram definitions for SOMADA (paper Section 4.3.4).

Layout is explicit: every node declares its lane, its row (vertical position on the
main path) and a horizontal offset inside the lane (0 = centre, +1 = exception
branch to the right). The emitters place nodes from these coordinates, so a flow
can be re-sequenced by editing row numbers rather than by moving boxes.
"""

from dataclasses import dataclass, field


@dataclass
class Node:
    key: str
    kind: str          # start | action | decision | merge | end
    label: str
    lane: str
    row: int
    offset: float = 0.0


@dataclass
class Edge:
    src: str
    dst: str
    guard: str = ""


@dataclass
class Activity:
    key: str
    title: str
    figure: str
    lanes: list[str]
    nodes: list[Node] = field(default_factory=list)
    edges: list[Edge] = field(default_factory=list)
    note: str = ""


# ---------------------------------------------------------------------------
# AD-1 master: end-to-end laboratory service request lifecycle
# ---------------------------------------------------------------------------

REQ = "Requester (Student / Faculty)"
APP = "Approver (Professor / Dean)"
HEAD = "Laboratory Head"
SYS = "SOMADA System"

AD1 = Activity(
    key="AD1",
    title="Laboratory Service Request Lifecycle",
    figure="Figure 15",
    lanes=[REQ, APP, HEAD, SYS],
    note="Covers Use Cases: File Laboratory Service Request, Approve Service Request, "
         "Issue Equipment, Process Return, Process Clearance (Tables 14-18).",
    nodes=[
        Node("start", "start", "", REQ, 0),
        Node("a_open", "action", "Open the Laboratory Service Request form at the kiosk", REQ, 1),
        Node("a_info", "action", "Enter requester information: student ID, subject,\nyear and section, and assigned professor", REQ, 2),
        Node("s_grid", "action", "Display the weekly schedule grid\nfor the selected room", SYS, 3),
        Node("a_select", "action", "Select room, date and time; state request basis,\nrequest type and usage type", REQ, 4),

        Node("d_advance", "decision", "Out-of-schedule request filed\nless than two days ahead?", SYS, 5),
        Node("s_reject", "action", "Reject the request and\nprompt refiling", SYS, 5, 1.0),

        Node("d_conflict", "decision", "Block conflicts with a committed block\nor an existing session?", SYS, 6),
        Node("s_conflict", "action", "Report the conflict and offer\nthe remaining vacant blocks", SYS, 6, 1.0),

        Node("d_usage", "decision", "Usage type is\nLaboratory Use?", SYS, 7),
        Node("s_catalogue", "action", "Display the catalogue with\nlive stock indicators", SYS, 8),
        Node("a_items", "action", "Select the required items and quantities", REQ, 9),
        Node("d_stock", "decision", "Requested quantity exceeds\nthe available stock?", SYS, 10),
        Node("s_flag", "action", "Flag the item so the requester\ncan adjust the quantity", SYS, 10, 1.0),

        Node("m1", "merge", "", SYS, 11),
        Node("a_group", "action", "Declare the group members\ntaking the session", REQ, 12),
        Node("a_submit", "action", "Submit the request", REQ, 13),

        Node("s_store", "action", "Store the request as Pending, generate the session\noccurrences and hold the blocks and quantities", SYS, 14),
        Node("s_email", "action", "Email the approver the request details\nand a confirmation token", SYS, 15),

        Node("a_review", "action", "Open the notification and\nreview the request", APP, 16),
        Node("s_escalate", "action", "Escalate the request\nto the Dean", SYS, 16, 1.0),
        Node("d_token", "decision", "Token valid\nand unused?", SYS, 17),
        Node("s_reissue", "action", "Refuse the token and\nissue a fresh notification", SYS, 17, 1.0),
        Node("d_decision", "decision", "Confirm or\nDecline?", APP, 18),

        Node("s_approved", "action", "Write the approval record and\nset the status to Approved", SYS, 19),
        Node("s_declined", "action", "Set the status to Declined and\nrelease the held blocks", SYS, 19, 1.0),
        Node("s_notify_app", "action", "Notify the requester\nof the outcome", SYS, 20),
        Node("s_notify_dec", "action", "Notify the requester\nof the decline", SYS, 20, 1.0),
        Node("end_dec", "end", "", SYS, 21, 1.0),

        Node("a_open_req", "action", "Open the approved request\nfor the next session", HEAD, 21),
        Node("d_facility", "decision", "Usage type is\nfacility use only?", SYS, 22),
        Node("a_confirm_group", "action", "Record the confirmed group member\nID numbers against the borrowing record", HEAD, 22),
        Node("a_issue", "action", "Confirm the items and record\nthe quantity issued for each", HEAD, 23),
        Node("d_onhand", "decision", "Issued quantity available\non hand?", SYS, 24),
        Node("a_reduce", "action", "Record a reduced quantity or a\nsubstitute coordinated with the professor", HEAD, 24, 1.0),
        Node("s_borrow", "action", "Write the borrowing record, deduct the issued\nquantities and set the request to Ongoing", SYS, 25),
        Node("s_slip", "action", "Produce the borrowing slip", SYS, 26),
        Node("a_release", "action", "Release the items;\nboth parties sign the slip", HEAD, 27),

        Node("a_conduct", "action", "Conduct the laboratory session", REQ, 28),
        Node("a_check", "action", "Check the returned items\nafter the session", HEAD, 29),
        Node("s_balance", "action", "Compute the unreturned balance\nfor each item", SYS, 30),
        Node("d_type", "decision", "Item type is\nEquipment?", SYS, 31),
        Node("a_classify", "action", "Classify the unreturned equipment\nas Broken or Lost", HEAD, 32),
        Node("s_consumed", "action", "Mark the unreturned consumable\nquantity as Consumed", SYS, 32, 1.0),
        Node("s_writeblc", "action", "Write the Broken, Loss and Consumed entries, restore stock\nfor returned equipment and write the laboratory usage log", SYS, 33),

        Node("d_account", "decision", "Broken or lost balance\nrecorded?", SYS, 34),
        Node("a_member", "action", "Select the accountable group member\nfrom the borrowing record", HEAD, 35),
        Node("d_group", "decision", "Group members recorded\non the request?", SYS, 36),
        Node("s_faculty", "action", "Raise the clearance against\nthe supervising faculty member", SYS, 36, 1.0),
        Node("s_clearance", "action", "Write the clearance and its items;\npublish to the request tracking screen", SYS, 37),
        Node("a_settle", "action", "Mark the clearance Cleared or\nReplaced on settlement", HEAD, 38),
        Node("d_settled", "decision", "Settled before the\nend of the term?", SYS, 39),
        Node("s_openclr", "action", "Leave the clearance open and list it\nas outstanding in the end-term report", SYS, 39, 1.0),

        Node("m2", "merge", "", SYS, 40),
        Node("d_more", "decision", "Whole-term request with\nsessions remaining?", SYS, 41),
        Node("s_complete", "action", "Set the request status to Completed", SYS, 42),
        Node("end", "end", "", SYS, 43),
    ],
    edges=[
        Edge("start", "a_open"),
        Edge("a_open", "a_info"),
        Edge("a_info", "s_grid"),
        Edge("s_grid", "a_select"),
        Edge("a_select", "d_advance"),
        Edge("d_advance", "s_reject", "yes"),
        Edge("s_reject", "a_select"),
        Edge("d_advance", "d_conflict", "no"),
        Edge("d_conflict", "s_conflict", "yes"),
        Edge("s_conflict", "a_select"),
        Edge("d_conflict", "d_usage", "no"),
        Edge("d_usage", "s_catalogue", "yes"),
        Edge("s_catalogue", "a_items"),
        Edge("a_items", "d_stock"),
        Edge("d_stock", "s_flag", "yes"),
        Edge("s_flag", "a_items"),
        Edge("d_stock", "m1", "no"),
        Edge("d_usage", "m1", "no - facility use only"),
        Edge("m1", "a_group"),
        Edge("a_group", "a_submit"),
        Edge("a_submit", "s_store"),
        Edge("s_store", "s_email"),
        Edge("s_email", "a_review"),
        Edge("a_review", "d_token"),
        Edge("d_token", "s_reissue", "no"),
        Edge("s_reissue", "a_review"),
        Edge("d_token", "d_decision", "yes"),
        Edge("d_decision", "s_escalate", "no response\nbefore session date"),
        Edge("s_escalate", "a_review"),
        Edge("d_decision", "s_declined", "decline"),
        Edge("s_declined", "s_notify_dec"),
        Edge("s_notify_dec", "end_dec"),
        Edge("d_decision", "s_approved", "confirm"),
        Edge("s_approved", "s_notify_app"),
        Edge("s_notify_app", "a_open_req"),
        Edge("a_open_req", "d_facility"),
        Edge("d_facility", "a_conduct", "yes"),
        Edge("d_facility", "a_confirm_group", "no"),
        Edge("a_confirm_group", "a_issue"),
        Edge("a_issue", "d_onhand"),
        Edge("d_onhand", "a_reduce", "no"),
        Edge("a_reduce", "a_issue"),
        Edge("d_onhand", "s_borrow", "yes"),
        Edge("s_borrow", "s_slip"),
        Edge("s_slip", "a_release"),
        Edge("a_release", "a_conduct"),
        Edge("a_conduct", "a_check"),
        Edge("a_check", "s_balance"),
        Edge("s_balance", "d_type"),
        Edge("d_type", "a_classify", "yes"),
        Edge("d_type", "s_consumed", "no"),
        Edge("a_classify", "s_writeblc"),
        Edge("s_consumed", "s_writeblc"),
        Edge("s_writeblc", "d_account"),
        Edge("d_account", "a_member", "yes"),
        Edge("d_account", "m2", "no"),
        Edge("a_member", "d_group"),
        Edge("d_group", "s_faculty", "no"),
        Edge("s_faculty", "s_clearance"),
        Edge("d_group", "s_clearance", "yes"),
        Edge("s_clearance", "a_settle"),
        Edge("a_settle", "d_settled"),
        Edge("d_settled", "s_openclr", "no"),
        Edge("s_openclr", "m2"),
        Edge("d_settled", "m2", "yes"),
        Edge("m2", "d_more"),
        Edge("d_more", "a_open_req", "yes"),
        Edge("d_more", "s_complete", "no"),
        Edge("s_complete", "end"),
    ],
)


# ---------------------------------------------------------------------------
# AD-2: Manage Equipment Inventory
# ---------------------------------------------------------------------------

AD2 = Activity(
    key="AD2",
    title="Manage Equipment Inventory",
    figure="Figure 16",
    lanes=[HEAD, SYS],
    note="Covers Use Case: Manage Equipment Inventory (Table 20); Backlog 01, 04, 12.",
    nodes=[
        Node("start", "start", "", HEAD, 0),
        Node("a_open", "action", "Sign in and open Inventory Management", HEAD, 1),
        Node("s_show", "action", "Display the catalogue with existing, available,\nin use and reserved quantities", SYS, 2),
        Node("a_filter", "action", "Search or filter the catalogue", HEAD, 3),
        Node("s_filter", "action", "Apply the search or filter", SYS, 4),
        Node("d_action", "decision", "Add, Edit or Remove?", HEAD, 5),

        Node("a_add", "action", "Enter name, description, category, item type,\nunit of measure and quantities", HEAD, 6, -0.6),
        Node("a_edit", "action", "Amend the selected holding", HEAD, 6, 0.6),
        Node("d_out", "decision", "Outstanding issued\nquantity exists?", SYS, 6),
        Node("s_refuse", "action", "Refuse the removal", SYS, 7, 1.0),
        Node("a_delete", "action", "Confirm the removal", HEAD, 7),

        Node("m1", "merge", "", SYS, 8),
        Node("d_rules", "decision", "Entry consistent with category,\nunit and item type rules?", SYS, 9),
        Node("s_reject", "action", "Reject: a consumable marked returnable or\nequipment marked depletable", SYS, 9, 1.0),
        Node("d_dup", "decision", "Duplicate name within\nthe same category?", SYS, 10),
        Node("s_warn", "action", "Warn before saving", SYS, 10, 1.0),
        Node("a_confirm", "action", "Confirm or amend the entry", HEAD, 11, 1.0),
        Node("a_save", "action", "Save the change", HEAD, 11),
        Node("s_store", "action", "Store the change and recompute existing,\navailable, in use and reserved quantities", SYS, 12),
        Node("d_low", "decision", "Quantity below the\nreorder level?", SYS, 13),
        Node("s_low", "action", "Raise a low stock flag\non the dashboard", SYS, 13, 1.0),
        Node("s_attrib", "action", "Attribute the change to the laboratory head\nand the date", SYS, 14),
        Node("end", "end", "", SYS, 15),
    ],
    edges=[
        Edge("start", "a_open"),
        Edge("a_open", "s_show"),
        Edge("s_show", "a_filter"),
        Edge("a_filter", "s_filter"),
        Edge("s_filter", "d_action"),
        Edge("d_action", "a_add", "add"),
        Edge("d_action", "a_edit", "edit"),
        Edge("d_action", "d_out", "remove"),
        Edge("d_out", "s_refuse", "yes"),
        Edge("s_refuse", "d_action"),
        Edge("d_out", "a_delete", "no"),
        Edge("a_add", "m1"),
        Edge("a_edit", "m1"),
        Edge("a_delete", "m1"),
        Edge("m1", "d_rules"),
        Edge("d_rules", "s_reject", "no"),
        Edge("s_reject", "d_action"),
        Edge("d_rules", "d_dup", "yes"),
        Edge("d_dup", "s_warn", "yes"),
        Edge("s_warn", "a_confirm"),
        Edge("a_confirm", "a_save"),
        Edge("d_dup", "a_save", "no"),
        Edge("a_save", "s_store"),
        Edge("s_store", "d_low"),
        Edge("d_low", "s_low", "yes"),
        Edge("s_low", "s_attrib"),
        Edge("d_low", "s_attrib", "no"),
        Edge("s_attrib", "end"),
    ],
)


# ---------------------------------------------------------------------------
# AD-3: Log Waste Disposal
# ---------------------------------------------------------------------------

AD3 = Activity(
    key="AD3",
    title="Log Waste Disposal",
    figure="Figure 17",
    lanes=[HEAD, SYS],
    note="Covers Use Case: Log Waste Disposal (Table 19); Objective 6, Backlog 13.",
    nodes=[
        Node("start", "start", "", HEAD, 0),
        Node("a_open", "action", "Open the Waste Disposal screen", HEAD, 1),
        Node("s_candidates", "action", "Display the candidate items from the\nBroken, Loss and Consumed log", SYS, 2),
        Node("a_review", "action", "Review the items recorded as\nbroken, lost or consumed", HEAD, 3),
        Node("d_repair", "decision", "Item can be\nrepaired?", HEAD, 4),
        Node("a_retain", "action", "Retain the item; create\nno disposal entry", HEAD, 5, 1.0),
        Node("end_retain", "end", "", HEAD, 6, 1.0),
        Node("a_select", "action", "Select the item for withdrawal and state\nthe reason and quantity", HEAD, 5),
        Node("d_qty", "decision", "Quantity within the\nrecorded balance?", SYS, 6),
        Node("s_rejqty", "action", "Reject the entry", SYS, 6, 1.0),
        Node("a_class", "action", "Classify the item as\nGeneral or Hazardous waste", HEAD, 7),
        Node("d_class", "decision", "Classification\nsupplied?", SYS, 8),
        Node("s_block", "action", "Block saving until the item\nis classified", SYS, 8, 1.0),
        Node("a_save", "action", "Save the disposal entry", HEAD, 9),
        Node("s_write", "action", "Write the disposal record and reduce\nthe inventory quantity", SYS, 10),
        Node("d_haz", "decision", "Classified as\nhazardous?", SYS, 11),
        Node("s_haz", "action", "Flag for separate collection and\ncompliance reporting", SYS, 11, 1.0),
        Node("s_report", "action", "Make the entry available to\nthe end-term report", SYS, 12),
        Node("end", "end", "", SYS, 13),
    ],
    edges=[
        Edge("start", "a_open"),
        Edge("a_open", "s_candidates"),
        Edge("s_candidates", "a_review"),
        Edge("a_review", "d_repair"),
        Edge("d_repair", "a_retain", "yes"),
        Edge("a_retain", "end_retain"),
        Edge("d_repair", "a_select", "no"),
        Edge("a_select", "d_qty"),
        Edge("d_qty", "s_rejqty", "no"),
        Edge("s_rejqty", "a_select"),
        Edge("d_qty", "a_class", "yes"),
        Edge("a_class", "d_class"),
        Edge("d_class", "s_block", "no"),
        Edge("s_block", "a_class"),
        Edge("d_class", "a_save", "yes"),
        Edge("a_save", "s_write"),
        Edge("s_write", "d_haz"),
        Edge("d_haz", "s_haz", "yes"),
        Edge("s_haz", "s_report"),
        Edge("d_haz", "s_report", "no"),
        Edge("s_report", "end"),
    ],
)


# ---------------------------------------------------------------------------
# AD-4: Forecast Consumable Demand
# ---------------------------------------------------------------------------

AD4 = Activity(
    key="AD4",
    title="Forecast Consumable Demand",
    figure="Figure 18",
    lanes=[SYS, HEAD],
    note="Covers Use Case: Forecast Consumable Demand (Table 21); Objective 5, Backlog 14.",
    nodes=[
        Node("start", "start", "", SYS, 0),
        Node("s_trigger", "action", "Scheduled recalculation runs over the historical\nusage and consumption records", SYS, 1),
        Node("s_agg", "action", "Aggregate issued and consumed quantities per\nconsumable across past sessions", SYS, 2),
        Node("d_hist", "decision", "Consumption recorded\nfor the item?", SYS, 3),
        Node("s_exclude", "action", "Exclude the item\nfrom the forecast", SYS, 3, 1.0),
        Node("end_excl", "end", "", SYS, 4, 1.0),
        Node("s_rate", "action", "Compute the consumption rate and\nderive the reorder point", SYS, 4),
        Node("d_depth", "decision", "Sufficient historical\ndepth?", SYS, 5),
        Node("s_indic", "action", "Report the rate as indicative and\nsuppress the depletion date", SYS, 5, 1.0),
        Node("d_sched", "decision", "Term schedule\nrecorded?", SYS, 6),
        Node("s_norizon", "action", "Compute on consumption rate alone,\nwithout a session horizon", SYS, 6, 1.0),
        Node("s_compare", "action", "Compare projected consumption against the\nsessions remaining in the term", SYS, 7),
        Node("m1", "merge", "", SYS, 8),
        Node("s_list", "action", "List the items projected to deplete with\na projected depletion date", SYS, 9),
        Node("s_alert", "action", "Raise a low stock alert and publish the\nforecast to the dashboard insights", SYS, 10),
        Node("a_review", "action", "Open the dashboard and review\nthe items at risk of depletion", HEAD, 11),
        Node("a_restock", "action", "Arrange restocking for\nthe items concerned", HEAD, 12),
        Node("end", "end", "", HEAD, 13),
    ],
    edges=[
        Edge("start", "s_trigger"),
        Edge("s_trigger", "s_agg"),
        Edge("s_agg", "d_hist"),
        Edge("d_hist", "s_exclude", "no"),
        Edge("s_exclude", "end_excl"),
        Edge("d_hist", "s_rate", "yes"),
        Edge("s_rate", "d_depth"),
        Edge("d_depth", "s_indic", "no"),
        Edge("s_indic", "m1"),
        Edge("d_depth", "d_sched", "yes"),
        Edge("d_sched", "s_norizon", "no"),
        Edge("s_norizon", "m1"),
        Edge("d_sched", "s_compare", "yes"),
        Edge("s_compare", "m1"),
        Edge("m1", "s_list"),
        Edge("s_list", "s_alert"),
        Edge("s_alert", "a_review"),
        Edge("a_review", "a_restock"),
        Edge("a_restock", "end"),
    ],
)


ACTIVITIES = [AD1, AD2, AD3, AD4]
