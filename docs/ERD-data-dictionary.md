# SOMADA Data Dictionary

Generated from `tools/somada_diagrams/model.py`. Do not edit by hand.

**27 entities, 51 relationships.** All 15 Level 1 data stores are accounted for.

## Data store reconciliation

| Store | Level 1 name | ERD entity |
| --- | --- | --- |
| D1 | Reservation Records | `SERVICE_REQUEST` |
| D2 | Borrowing Records | `BORROWING_RECORD` |
| D3 | Approval Records | `APPROVAL` |
| D4 | Clearance Records | `CLEARANCE` |
| D5 | Equipment Inventory Records | `ITEM` |
| D6 | Laboratory Schedule | `SCHEDULE_BLOCK` |
| D7 | Broken, Loss & Consumed Logs | `BLC_LOG` |
| D8 | Physics Laboratory Logs | `LAB_USAGE_LOG` |
| D9 | Circuits Laboratory Logs | `LAB_USAGE_LOG` |
| D10 | Daily Task Logs | `DAILY_TASK_LOG` |
| D11 | Waste Disposal Record | `WASTE_DISPOSAL` |
| D12 | Chatbot Knowledge Base | `CHATBOT_KB` |
| D13 | Chatbot Conversation Logs | `CHATBOT_CONVERSATION_LOG` |
| D14 | Forecast Results | `FORECAST_RESULT` |
| D15 | System Account | `SYSTEM_ACCOUNT` |

## Entities carrying no data store

These are master data, associative entities resolving a many-to-many, or line-item
children of a composite store. A Level 1 DFD does not decompose composite stores,
so their absence from Figure 3 is expected rather than an omission.

| Entity | Justification |
| --- | --- |
| `STUDENT` | Master data. Gap 02 and Backlog 02/03 require accountability by named student. |
| `FACULTY` | Master data. Supplies requester, approver and supervising roles; role attribute covers the Dean actor. |
| `LABORATORY_ROOM` | Master data. Discriminates D8 from D9 and scopes schedule, request and inventory. |
| `SUBJECT` | Master data. Appears on the request form, clearance form and schedule grid. |
| `TERM` | Master data. Supplies the horizon required by Table 21 (sessions remaining) and Table 25. |
| `ITEM_CATEGORY` | Master data. Separates category from item_type so the equipment/consumable rule is enforceable. |
| `REQUEST_GROUP_MEMBER` | Associative entity resolving SERVICE_REQUEST : STUDENT M:N. Holds the group declared at filing (Section 1.5.1, Table 14). |
| `BORROWING_GROUP_MEMBER` | Associative entity resolving BORROWING_RECORD : STUDENT M:N. Holds the group confirmed at issuance, which Process 3.3 and Table 18 make the source of the accountable member. |
| `REQUEST_ITEM` | Line items of the composite D1 record. |
| `REQUEST_CHEMICAL` | Line items of the composite D1 record; models SR Form 3 Chemicals/Reagents. |
| `LAB_SESSION` | Occurrence entity. Without it a whole-term request cannot be conflict-checked, counted, or completed per session (Section 1.5.2, Tables 17 and 21). |
| `BORROWING_ITEM` | Line items of the composite D2 record; holds the Table 17 reconciliation. |
| `CLEARANCE_ITEM` | Line items of the composite D4 record; the Clearance screen shows Items(n). |

## Entity detail

### STUDENT

No login and no registrar integration. The row is created the first time the student enters a valid NU student number; the number is the natural key.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| student_id | VARCHAR(11) | PK | NU format, e.g. 2025-1033414 |
| last_name | VARCHAR(60) |  |  |
| first_name | VARCHAR(60) |  |  |
| middle_initial | CHAR(1) |  |  |
| program | VARCHAR(40) |  |  |
| year_section | VARCHAR(20) |  |  |
| nu_email | VARCHAR(80) |  |  |
| first_recorded_at | DATETIME |  |  |

### FACULTY

Self-populating on first valid faculty ID, as for STUDENT. No login. faculty_role carries the Dean actor rather than a separate entity.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| faculty_id | VARCHAR(11) | PK | NU faculty ID number |
| last_name | VARCHAR(60) |  |  |
| first_name | VARCHAR(60) |  |  |
| nu_email | VARCHAR(80) |  |  |
| school_department | VARCHAR(60) |  |  |
| faculty_role | ENUM |  | Professor | Dean |
| first_recorded_at | DATETIME |  |  |

### SYSTEM_ACCOUNT — data store D15

Exactly one row: the Physics and Circuits Laboratory Head (Section 1.5.4, Table 30). Reset and remember fields carry Figures 15 and 16.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| account_id | INT | PK |  |
| username | VARCHAR(40) |  |  |
| nu_email | VARCHAR(80) |  |  |
| password_hash | VARCHAR(255) |  |  |
| full_name | VARCHAR(120) |  |  |
| account_role | ENUM |  |  |
| reset_token | VARCHAR(64) |  |  |
| reset_token_expires_at | DATETIME |  |  |
| remember_token | VARCHAR(64) |  |  |
| is_active | BOOLEAN |  |  |
| last_login_at | DATETIME |  |  |

### LABORATORY_ROOM

Discriminates the Physics (D8) and Circuits (D9) usage logs.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| room_id | INT | PK |  |
| room_name | VARCHAR(60) |  |  |
| room_code | VARCHAR(20) |  |  |
| laboratory_type | ENUM |  |  |
| capacity | INT |  |  |

### SUBJECT

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| subject_code | VARCHAR(15) | PK |  |
| subject_title | VARCHAR(120) |  |  |
| school_department | VARCHAR(60) |  |  |

### TERM

Supplies the session horizon required by Table 21 and Table 25.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| term_id | INT | PK |  |
| school_year | VARCHAR(9) |  |  |
| term_no | TINYINT |  |  |
| start_date | DATE |  |  |
| end_date | DATE |  |  |

### ITEM_CATEGORY

Separated from item_type so the equipment/consumable rule is enforceable.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| category_id | INT | PK |  |
| category_name | VARCHAR(60) |  |  |
| room_id | INT | FK |  |
| description | VARCHAR(200) |  |  |

### ITEM — data store D5

Quantity-based, not per-unit: Section IV records that per-unit item identifiers were replaced with quantity tracking, so there is no ITEM_UNIT entity. item_type bars Consumed on equipment (Backlog 12, Table 17).


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| item_id | INT | PK |  |
| item_name | VARCHAR(120) |  |  |
| description | VARCHAR(200) |  |  |
| category_id | INT | FK |  |
| room_id | INT | FK |  |
| item_type | ENUM |  | Equipment | Consumable |
| unit_of_measure | VARCHAR(20) |  |  |
| qty_existing | INT |  |  |
| qty_available | INT |  |  |
| qty_in_use | INT |  |  |
| qty_reserved | INT |  |  |
| reorder_level | INT |  |  |
| condition_status | ENUM |  |  |
| updated_by_account_id | INT | FK |  |
| updated_at | DATETIME |  |  |

### SCHEDULE_BLOCK — data store D6

The Dean's term schedule. Vacant blocks feed out-of-schedule filing.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| block_id | INT | PK |  |
| room_id | INT | FK |  |
| term_id | INT | FK |  |
| subject_code | VARCHAR(15) | FK |  |
| faculty_id | VARCHAR(11) | FK |  |
| day_of_week | ENUM |  |  |
| start_time | TIME |  |  |
| end_time | TIME |  |  |
| block_status | ENUM |  | Laboratory | Lecture | Vacant |
| section | VARCHAR(20) |  |  |

### SERVICE_REQUEST — data store D1

Status domain: Pending | Approved | Declined | Ongoing | Completed. Every value is traceable to Section 1.5.1, Table 15 or Table 17.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| request_id | VARCHAR(15) | PK |  |
| term_id | INT | FK |  |
| room_id | INT | FK |  |
| subject_code | VARCHAR(15) | FK |  |
| requester_type | ENUM |  | Student | Faculty |
| requester_student_id | VARCHAR(11) | FK |  |
| requester_faculty_id | VARCHAR(11) | FK |  |
| approver_faculty_id | VARCHAR(11) | FK |  |
| year_section | VARCHAR(20) |  |  |
| school_department | VARCHAR(60) |  |  |
| request_basis | ENUM |  | On-Schedule | Out-of-Schedule |
| request_type | ENUM |  | Whole-Term | One-Time |
| usage_type | ENUM |  | Facility-Only | Laboratory-Use |
| date_filed | DATETIME |  |  |
| request_status | ENUM |  |  |
| remarks | VARCHAR(255) |  |  |

### REQUEST_GROUP_MEMBER

The group DECLARED at filing (Section 1.5.1, Table 14 step 5). Resolves SERVICE_REQUEST : STUDENT M:N.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| request_id | VARCHAR(15) | PK,FK |  |
| student_id | VARCHAR(11) | PK,FK |  |
| member_role | ENUM |  | Leader | Member |

### REQUEST_ITEM

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| request_item_id | INT | PK |  |
| request_id | VARCHAR(15) | FK |  |
| item_id | INT | FK |  |
| qty_requested | INT |  |  |
| unit | VARCHAR(20) |  |  |
| remarks | VARCHAR(200) |  |  |

### REQUEST_CHEMICAL

Models the free-text Chemicals/Reagents block on SR Form 3.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| request_chemical_id | INT | PK |  |
| request_id | VARCHAR(15) | FK |  |
| description | VARCHAR(200) |  |  |
| quantity | DECIMAL(8,2) |  |  |
| unit | VARCHAR(20) |  |  |

### APPROVAL — data store D3

1..N per request: expired or reissued tokens each write a row (Table 15).


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| approval_id | INT | PK |  |
| request_id | VARCHAR(15) | FK |  |
| approver_faculty_id | VARCHAR(11) | FK |  |
| approver_email | VARCHAR(80) |  |  |
| confirmation_token | VARCHAR(64) |  |  |
| token_issued_at | DATETIME |  |  |
| token_expires_at | DATETIME |  |  |
| token_used_at | DATETIME |  |  |
| decision | ENUM |  | Approved | Declined | Unanswered |
| decided_at | DATETIME |  |  |
| escalated_to_dean | BOOLEAN |  |  |

### LAB_SESSION

One row per dated occurrence of a request. Whole-term request -> N rows. Named LAB_SESSION, not SESSION, to avoid collision with the login session established by Process 10.3 and shown on the context diagram.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| lab_session_id | INT | PK |  |
| request_id | VARCHAR(15) | FK |  |
| room_id | INT | FK |  |
| block_id | INT | FK | NULL for out-of-schedule |
| session_date | DATE |  |  |
| start_time | TIME |  |  |
| end_time | TIME |  |  |
| session_status | ENUM |  |  |

### BORROWING_RECORD — data store D2

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| borrowing_id | VARCHAR(15) | PK | e.g. BR-2026-0001 |
| lab_session_id | INT | FK |  |
| request_id | VARCHAR(15) | FK |  |
| supervising_faculty_id | VARCHAR(11) | FK |  |
| issued_by_account_id | INT | FK |  |
| date_issued | DATETIME |  |  |
| date_returned | DATETIME |  |  |
| borrowing_status | ENUM |  |  |
| slip_printed | BOOLEAN |  |  |
| remarks | VARCHAR(255) |  |  |

### BORROWING_GROUP_MEMBER

The group CONFIRMED at issuance. Process 3.3 receives Group Member ID from the laboratory head, and Table 18 makes the borrowing record the source of the accountable member. Clearance is raised along this entity, not the declared one.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| borrowing_id | VARCHAR(15) | PK,FK |  |
| student_id | VARCHAR(11) | PK,FK |  |
| member_role | ENUM |  | Leader | Member |
| recorded_at | DATETIME |  |  |

### BORROWING_ITEM

Reconciliation row of Table 17. qty_consumed = 0 where item_type = Equipment.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| borrowing_item_id | INT | PK |  |
| borrowing_id | VARCHAR(15) | FK |  |
| item_id | INT | FK |  |
| qty_issued | INT |  |  |
| qty_returned | INT |  |  |
| qty_consumed | INT |  |  |
| qty_broken | INT |  |  |
| qty_lost | INT |  |  |
| unit | VARCHAR(20) |  |  |
| remarks | VARCHAR(200) |  |  |

### BLC_LOG — data store D7

Carries the student, not only the professor (Gap 03). Process 3.9 writes the derived rows arising from a return; Process 6.2 writes manual adjustments for loss outside a borrowing transaction, where both foreign keys are null. Symmetric with LAB_USAGE_LOG.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| blc_id | INT | PK |  |
| borrowing_item_id | INT | FK | NULL on a manual adjustment |
| item_id | INT | FK |  |
| lab_session_id | INT | FK | NULL on a manual adjustment |
| accountable_student_id | VARCHAR(11) | FK |  |
| supervising_faculty_id | VARCHAR(11) | FK |  |
| log_type | ENUM |  | Broken | Loss | Consumed |
| quantity | INT |  |  |
| unit | VARCHAR(20) |  |  |
| log_date | DATE |  |  |
| entry_source | ENUM |  | Derived | Manual |
| recorded_by_account_id | INT | FK |  |
| remarks | VARCHAR(200) |  |  |

### CLEARANCE — data store D4

One per accountable student, never per group (Table 18).


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| clearance_id | VARCHAR(15) | PK |  |
| borrowing_id | VARCHAR(15) | FK |  |
| student_id | VARCHAR(11) | FK |  |
| subject_code | VARCHAR(15) | FK |  |
| supervising_faculty_id | VARCHAR(11) | FK |  |
| year_section | VARCHAR(20) |  |  |
| form_no | VARCHAR(30) |  |  |
| date_issued | DATE |  |  |
| clearance_status | ENUM |  | Pending | Replaced | Cleared |
| date_settled | DATE |  |  |
| issued_by_account_id | INT | FK |  |
| remarks | VARCHAR(255) |  |  |

### CLEARANCE_ITEM

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| clearance_item_id | INT | PK |  |
| clearance_id | VARCHAR(15) | FK |  |
| blc_id | INT | FK |  |
| item_id | INT | FK |  |
| quantity | INT |  |  |
| unit | VARCHAR(20) |  |  |
| settlement_type | ENUM |  | Replaced | Cleared | Outstanding |
| remarks | VARCHAR(200) |  |  |

### WASTE_DISPOSAL — data store D11

disposal_no, waste_type, disposal_method and disposal_status are taken from the Figure 37 screen description.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| disposal_id | INT | PK |  |
| disposal_no | VARCHAR(20) |  | searchable reference, Figure 37 |
| item_id | INT | FK |  |
| blc_id | INT | FK |  |
| quantity | INT |  |  |
| unit | VARCHAR(20) |  |  |
| reason | VARCHAR(200) |  |  |
| waste_class | ENUM |  | General | Hazardous |
| waste_type | VARCHAR(60) |  |  |
| disposal_method | VARCHAR(60) |  |  |
| disposal_status | ENUM |  |  |
| disposal_date | DATE |  |  |
| disposed_by_account_id | INT | FK |  |

### LAB_USAGE_LOG — data store D8/D9

One entity for D8 and D9; room_id discriminates Physics from Circuits. Rows are generated from LAB_SESSION and BORROWING_ITEM when a session closes, satisfying Gap 05. Processes 6.3 and 6.4 remain as the manual-adjustment path for laboratory activity with no borrowing transaction, where lab_session_id is null.


| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| usage_log_id | INT | PK |  |
| room_id | INT | FK |  |
| lab_session_id | INT | FK | NULL on a manual adjustment |
| subject_code | VARCHAR(15) | FK |  |
| faculty_id | VARCHAR(11) | FK |  |
| log_date | DATE |  |  |
| particulars | VARCHAR(200) |  |  |
| quantity | INT |  |  |
| unit | VARCHAR(20) |  |  |
| entry_source | ENUM |  | Derived | Manual |
| recorded_by_account_id | INT | FK |  |

### DAILY_TASK_LOG — data store D10

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| task_log_id | INT | PK |  |
| account_id | INT | FK |  |
| log_date | DATE |  | UNIQUE - one entry per date |
| work_availability | ENUM |  | On-Site | WFH | Day-Off | Leave |
| sessions_completed | INT |  |  |
| inquiries_handled | INT |  |  |
| is_late | BOOLEAN |  |  |
| remarks | VARCHAR(255) |  |  |

### FORECAST_RESULT — data store D14

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| forecast_id | INT | PK |  |
| item_id | INT | FK |  |
| term_id | INT | FK |  |
| run_date | DATETIME |  |  |
| consumption_rate | DECIMAL(8,3) |  |  |
| reorder_point | INT |  |  |
| sessions_remaining | INT |  |  |
| projected_depletion_date | DATE |  |  |
| confidence_level | ENUM |  | Indicative | Reliable |
| alert_raised | BOOLEAN |  |  |

### CHATBOT_KB — data store D12

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| kb_id | INT | PK |  |
| topic | VARCHAR(120) |  |  |
| content | TEXT |  |  |
| source_entity | VARCHAR(40) |  |  |
| last_synced_at | DATETIME |  |  |
| is_active | BOOLEAN |  |  |

### CHATBOT_CONVERSATION_LOG — data store D13

| Attribute | Type | Key | Note |
| --- | --- | --- | --- |
| conversation_log_id | INT | PK |  |
| kb_id | INT | FK |  |
| student_id | VARCHAR(11) | FK |  |
| faculty_id | VARCHAR(11) | FK |  |
| verified_user_type | ENUM |  |  |
| question_text | TEXT |  |  |
| answer_text | TEXT |  |  |
| asked_at | DATETIME |  |  |
| was_answered | BOOLEAN |  |  |
| fallback_reason | VARCHAR(120) |  |  |

## Relationships

| Parent | Cardinality | Child | Reading |
| --- | --- | --- | --- |
| `ITEM_CATEGORY` | 1 : 0..N | `ITEM` | ITEM_CATEGORY classifies ITEM |
| `LABORATORY_ROOM` | 1 : 0..N | `ITEM` | LABORATORY_ROOM stores ITEM |
| `LABORATORY_ROOM` | 1 : 0..N | `ITEM_CATEGORY` | LABORATORY_ROOM scopes ITEM_CATEGORY |
| `SYSTEM_ACCOUNT` | 1 : 0..N | `ITEM` | SYSTEM_ACCOUNT maintains ITEM |
| `LABORATORY_ROOM` | 1 : 0..N | `SCHEDULE_BLOCK` | LABORATORY_ROOM is scheduled in SCHEDULE_BLOCK |
| `TERM` | 1 : 1..N | `SCHEDULE_BLOCK` | TERM governs SCHEDULE_BLOCK |
| `SUBJECT` | 0..1 : 0..N | `SCHEDULE_BLOCK` | SUBJECT is taught in SCHEDULE_BLOCK |
| `FACULTY` | 0..1 : 0..N | `SCHEDULE_BLOCK` | FACULTY is assigned to SCHEDULE_BLOCK |
| `STUDENT` | 0..1 : 0..N | `SERVICE_REQUEST` | STUDENT files SERVICE_REQUEST |
| `FACULTY` | 0..1 : 0..N | `SERVICE_REQUEST` | FACULTY files SERVICE_REQUEST |
| `FACULTY` | 1 : 0..N | `SERVICE_REQUEST` | FACULTY approves SERVICE_REQUEST |
| `SUBJECT` | 1 : 0..N | `SERVICE_REQUEST` | SUBJECT is subject of SERVICE_REQUEST |
| `LABORATORY_ROOM` | 1 : 0..N | `SERVICE_REQUEST` | LABORATORY_ROOM is requested for SERVICE_REQUEST |
| `TERM` | 1 : 0..N | `SERVICE_REQUEST` | TERM contains SERVICE_REQUEST |
| `SERVICE_REQUEST` | 1 : 0..N | `REQUEST_GROUP_MEMBER` | SERVICE_REQUEST names REQUEST_GROUP_MEMBER |
| `STUDENT` | 1 : 0..N | `REQUEST_GROUP_MEMBER` | STUDENT is listed in REQUEST_GROUP_MEMBER |
| `SERVICE_REQUEST` | 1 : 0..N | `REQUEST_ITEM` | SERVICE_REQUEST lists REQUEST_ITEM |
| `ITEM` | 1 : 0..N | `REQUEST_ITEM` | ITEM is requested as REQUEST_ITEM |
| `SERVICE_REQUEST` | 1 : 0..N | `REQUEST_CHEMICAL` | SERVICE_REQUEST lists REQUEST_CHEMICAL |
| `SERVICE_REQUEST` | 1 : 1..N | `APPROVAL` | SERVICE_REQUEST is decided by APPROVAL |
| `FACULTY` | 1 : 0..N | `APPROVAL` | FACULTY issues APPROVAL |
| `SERVICE_REQUEST` | 1 : 1..N | `LAB_SESSION` | SERVICE_REQUEST schedules LAB_SESSION |
| `SCHEDULE_BLOCK` | 0..1 : 0..N | `LAB_SESSION` | SCHEDULE_BLOCK is occupied by LAB_SESSION |
| `LABORATORY_ROOM` | 1 : 0..N | `LAB_SESSION` | LABORATORY_ROOM hosts LAB_SESSION |
| `LAB_SESSION` | 1 : 0..1 | `BORROWING_RECORD` | LAB_SESSION issues BORROWING_RECORD |
| `FACULTY` | 1 : 0..N | `BORROWING_RECORD` | FACULTY supervises BORROWING_RECORD |
| `SYSTEM_ACCOUNT` | 1 : 0..N | `BORROWING_RECORD` | SYSTEM_ACCOUNT records BORROWING_RECORD |
| `BORROWING_RECORD` | 1 : 1..N | `BORROWING_ITEM` | BORROWING_RECORD itemises BORROWING_ITEM |
| `ITEM` | 1 : 0..N | `BORROWING_ITEM` | ITEM is issued as BORROWING_ITEM |
| `BORROWING_RECORD` | 1 : 0..N | `BORROWING_GROUP_MEMBER` | BORROWING_RECORD confirms BORROWING_GROUP_MEMBER |
| `STUDENT` | 1 : 0..N | `BORROWING_GROUP_MEMBER` | STUDENT is accountable in BORROWING_GROUP_MEMBER |
| `BORROWING_ITEM` | 0..1 : 0..N | `BLC_LOG` | BORROWING_ITEM results in BLC_LOG |
| `ITEM` | 1 : 0..N | `BLC_LOG` | ITEM is logged as BLC_LOG |
| `STUDENT` | 0..1 : 0..N | `BLC_LOG` | STUDENT is accountable for BLC_LOG |
| `LAB_SESSION` | 0..1 : 0..N | `BLC_LOG` | LAB_SESSION occurs in BLC_LOG |
| `BORROWING_RECORD` | 1 : 0..N | `CLEARANCE` | BORROWING_RECORD raises CLEARANCE |
| `STUDENT` | 1 : 0..N | `CLEARANCE` | STUDENT is issued CLEARANCE |
| `CLEARANCE` | 1 : 1..N | `CLEARANCE_ITEM` | CLEARANCE itemises CLEARANCE_ITEM |
| `BLC_LOG` | 0..1 : 0..N | `CLEARANCE_ITEM` | BLC_LOG is settled by CLEARANCE_ITEM |
| `ITEM` | 1 : 0..N | `CLEARANCE_ITEM` | ITEM covers CLEARANCE_ITEM |
| `ITEM` | 1 : 0..N | `WASTE_DISPOSAL` | ITEM is withdrawn as WASTE_DISPOSAL |
| `BLC_LOG` | 0..1 : 0..N | `WASTE_DISPOSAL` | BLC_LOG sources WASTE_DISPOSAL |
| `SYSTEM_ACCOUNT` | 1 : 0..N | `WASTE_DISPOSAL` | SYSTEM_ACCOUNT logs WASTE_DISPOSAL |
| `LAB_SESSION` | 1 : 0..N | `LAB_USAGE_LOG` | LAB_SESSION generates LAB_USAGE_LOG |
| `LABORATORY_ROOM` | 1 : 0..N | `LAB_USAGE_LOG` | LABORATORY_ROOM partitions LAB_USAGE_LOG |
| `SYSTEM_ACCOUNT` | 1 : 0..N | `DAILY_TASK_LOG` | SYSTEM_ACCOUNT submits DAILY_TASK_LOG |
| `ITEM` | 1 : 0..N | `FORECAST_RESULT` | ITEM is forecast for FORECAST_RESULT |
| `TERM` | 1 : 0..N | `FORECAST_RESULT` | TERM bounds FORECAST_RESULT |
| `CHATBOT_KB` | 0..1 : 0..N | `CHATBOT_CONVERSATION_LOG` | CHATBOT_KB grounds CHATBOT_CONVERSATION_LOG |
| `STUDENT` | 0..1 : 0..N | `CHATBOT_CONVERSATION_LOG` | STUDENT queries CHATBOT_CONVERSATION_LOG |
| `FACULTY` | 0..1 : 0..N | `CHATBOT_CONVERSATION_LOG` | FACULTY queries CHATBOT_CONVERSATION_LOG |
