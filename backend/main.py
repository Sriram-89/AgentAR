"""
Arthika AI (AgentAR) — Enterprise Ops, Smart Memory & Meeting Backend.

Silently powered by Vectorize Hindsight (RETAIN -> RECALL -> ADAPT) in the background
and Groq (llama-3.3-70b-versatile) with strict schema validation and safe fallbacks.
"""

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq

# Hindsight Smart Memory layer
try:
    from memory_service import (
        BANK_ID,
        get_hindsight_status,
        get_seed_memories,
        load_sprint_history,
        recall_project_context,
        store_sprint_event,
    )
except ImportError:
    from backend.memory_service import (
        BANK_ID,
        get_hindsight_status,
        get_seed_memories,
        load_sprint_history,
        recall_project_context,
        store_sprint_event,
    )

app = FastAPI(
    title="Arthika AI Backend",
    version="3.0.0",
)

# --- CORS Configuration (Vercel Production + Previews + Local Vite Dev) ---
DEFAULT_CORS_ORIGINS = (
    "https://agentar-frontend.vercel.app,"
    "http://localhost:5173,"
    "http://127.0.0.1:5173,"
    "http://localhost:5174,"
    "http://127.0.0.1:5174,"
    "https://agentar-frontend.vercel.app"
)
allowed_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", DEFAULT_CORS_ORIGINS).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^(https://.*\.vercel\.app|http://(localhost|127\.0\.0\.1)(:\d+)?)$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Groq LLM Configuration (Strictly llama-3.3-70b-versatile) ---
GROQ_MODEL = "llama-3.3-70b-versatile"
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
if GROQ_API_KEY == "YOUR_GROQ_API_KEY_HERE":
    GROQ_API_KEY = ""
groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

SPRINT_HISTORY_PATH = Path(__file__).resolve().parent.parent / "docs" / "sprint_history.json"

DEFAULT_ENGINEER_META = {
    "Priya": {
        "module": "FastAPI Order Core",
        "skill_match": 96,
        "quality_score": 97,
        "importance": "Critical",
        "strategy_tag": "API-First",
        "leave_count": 0,
        "attention_flags": [],
        "tasks": [
            {"id": "t_p1", "title": "Publish /orders REST & WebSocket contract", "status": "Done", "due": "Day 2"},
            {"id": "t_p2", "title": "Add PostgreSQL idempotency ledger guards", "status": "In Progress", "due": "Day 3"},
        ],
    },
    "Rahul": {
        "module": "Order Dashboard UI",
        "skill_match": 89,
        "quality_score": 86,
        "importance": "Critical",
        "strategy_tag": "+2d Buffer",
        "leave_count": 2,
        "attention_flags": ["Heavy Leaves"],
        "tasks": [
            {"id": "t_r1", "title": "Build real-time order metrics table", "status": "In Progress", "due": "Day 3"},
            {"id": "t_r2", "title": "Connect WebSocket live status updates", "status": "Review", "due": "Day 4"},
        ],
    },
    "Aarav": {
        "module": "API Integration & Backup",
        "skill_match": 94,
        "quality_score": 95,
        "importance": "Backup",
        "strategy_tag": "Paired Handoff",
        "leave_count": 0,
        "attention_flags": [],
        "tasks": [
            {"id": "t_a1", "title": "Stabilize API contract tests with Priya", "status": "Done", "due": "Day 2"},
            {"id": "t_a2", "title": "Maintain UI integration backup branch", "status": "In Progress", "due": "Day 4"},
        ],
    },
    "Sneha": {
        "module": "AI Telemetry & Alerts",
        "skill_match": 92,
        "quality_score": 93,
        "importance": "Lead",
        "strategy_tag": "Risk Guard",
        "leave_count": 1,
        "attention_flags": [],
        "tasks": [
            {"id": "t_s1", "title": "Configure sprint velocity anomaly alerts", "status": "In Progress", "due": "Day 3"},
            {"id": "t_s2", "title": "Validate executive forecasting telemetry", "status": "Review", "due": "Day 5"},
        ],
    },
    "Karthik": {
        "module": "Docker & 2G Offline Sync",
        "skill_match": 93,
        "quality_score": 94,
        "importance": "Lead",
        "strategy_tag": "2G Sync",
        "leave_count": 0,
        "attention_flags": [],
        "tasks": [
            {"id": "t_k1", "title": "Verify 160-char SMS relay pipeline", "status": "Done", "due": "Day 2"},
            {"id": "t_k2", "title": "Deploy staging container health checks", "status": "In Progress", "due": "Day 5"},
        ],
    },
    "Ananya": {
        "module": "Executive Analytics UI",
        "skill_match": 91,
        "quality_score": 90,
        "importance": "Lead",
        "strategy_tag": "UI Polish",
        "leave_count": 1,
        "attention_flags": ["Late Updates"],
        "tasks": [
            {"id": "t_an1", "title": "Design revenue & delivery trend charts", "status": "In Progress", "due": "Day 4"},
            {"id": "t_an2", "title": "Run accessibility & desktop responsive pass", "status": "Review", "due": "Day 5"},
        ],
    },
}


def _now_label() -> str:
    return datetime.now(timezone.utc).strftime("%H:%M UTC")


def _compress_sms_160(text: str) -> str:
    cleaned = " ".join(text.replace("\n", " ").split()).strip()
    if len(cleaned) <= 160:
        return cleaned
    clipped = cleaned[:157].rsplit(" ", 1)[0].rstrip()
    return (clipped or cleaned[:157]) + "..."


def _silent_retain(event_text: str, metadata: dict) -> bool:
    """Retains operational events into Hindsight without interrupting API responses."""
    try:
        store_sprint_event(event_text, metadata)
        return True
    except Exception:
        return False


def _silent_recall(query: str) -> list[dict]:
    try:
        res = recall_project_context(query)
        recalled = list(res.get("recalled_memories", []))
    except Exception:
        recalled = get_seed_memories(query)[:6]

    if state.get("session_memories"):
        seen = {m["text"] for m in recalled}
        live = [m for m in reversed(state["session_memories"]) if m["text"] not in seen]
        recalled = live + recalled
    return recalled


def load_initial_team() -> list[dict]:
    data = load_sprint_history(str(SPRINT_HISTORY_PATH))
    team_raw = data.get("team", [])
    share = round(100.0 / max(len(team_raw), 1), 1)
    team = []
    for member in team_raw:
        name = member["name"]
        meta = DEFAULT_ENGINEER_META.get(name, {})
        initials = "".join(part[0] for part in name.split())[:2].upper()
        team.append({
            **member,
            "avatar": initials,
            "module": meta.get("module", ", ".join(member.get("skills", [])[:2])),
            "skill_match": meta.get("skill_match", 90),
            "quality_score": meta.get("quality_score", 90),
            "importance": meta.get("importance", "Lead"),
            "strategy_tag": meta.get("strategy_tag", "Standard"),
            "leave_count": meta.get("leave_count", 0),
            "attention_flags": list(meta.get("attention_flags", [])),
            "tasks": [dict(t) for t in meta.get("tasks", [])],
            "status": "active",  # active | on_leave
            "accepted": name != "Rahul",  # Rahul sees Onboarding / Appointment screen first
            "change_requested": False,
            "workload_pct": share,
            "bonus_points": 30 if name == "Aarav" else (25 if name == "Priya" else 10),
            "penalty_points": 10 if meta.get("leave_count", 0) > 1 else 0,
        })
    return team


def _initial_project() -> dict:
    return {
        "name": "Sprint 5: Real-Time Order Dashboard",
        "team_name": "Core Platform Engineering",
        "team_lead": {"name": "Vikram Rao", "title": "Engineering Team Lead"},
        "scheduled_meet_notice": "Your Team Lead will schedule your next meet by tomorrow afternoon / evening.",
        "scheduled_meet": None,
    }


def _initial_milestones() -> list[dict]:
    return [
        {"id": "ms_1", "title": "M1: FastAPI Order Core & Schema Lock", "owner": "Priya", "progress": 100, "status": "Completed", "buffer_days": 0},
        {"id": "ms_2", "title": "M2: Real-Time Order Dashboard UI", "owner": "Rahul + Aarav", "progress": 60, "status": "In Progress", "buffer_days": 2},
        {"id": "ms_3", "title": "M3: Staging Deployment & 2G SMS Sync", "owner": "Karthik + Ananya", "progress": 35, "status": "In Progress", "buffer_days": 1},
    ]


def _initial_directives() -> list[dict]:
    return [
        {
            "id": "dir_1",
            "title": "Prioritize Order Dashboard API Stability",
            "priority": "Critical",
            "target_date": "Friday 5:00 PM",
            "message": "Ensure /orders endpoint latency stays under 120ms and assign backup coverage before client demo.",
            "from_role": "CEO / Manager",
            "sent_at": "09:15 UTC",
            "acknowledged": True,
        },
        {
            "id": "dir_2",
            "title": "Enforce Offline Catch-Up Summaries",
            "priority": "High",
            "target_date": "Ongoing",
            "message": "Any team member experiencing weak network drops must receive a concise MoM digest automatically.",
            "from_role": "CEO / Manager",
            "sent_at": "09:45 UTC",
            "acknowledged": True,
        },
    ]


def _initial_leave_requests() -> list[dict]:
    return [
        {
            "id": "lr_seed_1",
            "employee_id": "emp_06",
            "employee_name": "Ananya",
            "date": "2026-12-22",
            "reason": "Family appointment (half-day morning)",
            "status": "Pending",
            "submitted_at": "09:50 UTC",
        }
    ]


def _initial_uploads() -> list[dict]:
    return [
        {
            "id": "up_seed_1",
            "employee_id": "emp_01",
            "employee_name": "Priya",
            "title": "FastAPI Orders OpenAPI Schema v2",
            "file_name": "orders_openapi_v2.json",
            "note": "Verified idempotency keys and WebSocket payload contract.",
            "submitted_at": "09:40 UTC",
            "status": "Reviewed",
        }
    ]


def _initial_revenue_metrics() -> dict:
    return {
        "goal_progress_pct": 82,
        "monthly_revenue": "$428,500",
        "revenue_delta": "+14.2%",
        "cash_flow_variance": "+$36,200",
        "cash_flow_status": "Positive",
        "on_time_delivery_pct": 94,
        "active_sprint_health": "On Track",
        "revenue_series": [
            {"period": "Jul", "revenue_k": 310, "cash_flow_k": 14},
            {"period": "Aug", "revenue_k": 335, "cash_flow_k": 18},
            {"period": "Sep", "revenue_k": 362, "cash_flow_k": 22},
            {"period": "Oct", "revenue_k": 388, "cash_flow_k": 27},
            {"period": "Nov", "revenue_k": 405, "cash_flow_k": 31},
            {"period": "Dec", "revenue_k": 428.5, "cash_flow_k": 36.2},
        ],
        "delivery_curve": [
            {"sprint": "Sprint 1", "on_time": 52, "baseline": 52, "note": "Unbuffered baseline"},
            {"sprint": "Sprint 2", "on_time": 64, "baseline": 54, "note": "Leave backup paired"},
            {"sprint": "Sprint 3", "on_time": 78, "baseline": 55, "note": "Integration buffer added"},
            {"sprint": "Sprint 4", "on_time": 88, "baseline": 58, "note": "2G offline sync added"},
            {"sprint": "Sprint 5", "on_time": 94, "baseline": 57, "note": "Adaptive context active"},
        ],
    }


def _initial_clients() -> list[dict]:
    return [
        {
            "id": "cl_1",
            "client": "Northstar Retail Group",
            "project": "Real-Time Order Dashboard",
            "value": "$185,000",
            "delivery_date": "Dec 24",
            "status": "On Track",
            "note": "Protected by +2d UI integration buffer and backup pairing.",
        },
        {
            "id": "cl_2",
            "client": "Meridian Logistics",
            "project": "Field Operations 2G Sync",
            "value": "$142,000",
            "delivery_date": "Jan 06",
            "status": "On Track",
            "note": "160-char SMS relay verified in low-bandwidth staging.",
        },
        {
            "id": "cl_3",
            "client": "Apex Financial Services",
            "project": "Payment Webhook Migration",
            "value": "$101,500",
            "delivery_date": "Jan 15",
            "status": "Watchlist",
            "note": "Awaiting final compliance sign-off from security team.",
        },
    ]


def _build_meeting(team: list[dict], dropped_ids: Optional[set[str]] = None) -> dict:
    dropped_set = dropped_ids or set()
    role_assignments = []
    for member in team:
        if member["status"] == "on_leave":
            meet_status = "On Leave"
        elif member["id"] in dropped_set:
            meet_status = "Dropped - Weak Network"
        else:
            meet_status = "In Meet"

        role_assignments.append({
            "id": member["id"],
            "name": member["name"],
            "role": member["role"],
            "avatar": member["avatar"],
            "status": meet_status,
            "module": member["module"],
            "importance": member.get("importance", "Lead"),
            "strategy_tag": member.get("strategy_tag", "API-First"),
        })

    return {
        "meeting_id": "sprint-5-sync",
        "title": "Sprint 5 Architecture & Delivery Sync",
        "meet_link": "https://meet.arthika.ai/sprint-5-sync",
        "scheduled_time": "Today, 4:00 PM – 4:25 PM",
        "room_status": "Live",
        "summary_bullets": [
            "Priya finalized the FastAPI Order Core schema so dashboard integration can proceed without blockers.",
            "Rahul and Aarav remain paired on the Order Dashboard UI with a +2 day resilience buffer.",
            "Karthik confirmed the 160-character 2G offline sync pipeline is active for remote field check-ins.",
        ],
        "strategy_tags": ["API-First", "+2d Leave Buffer", "Backup Paired", "2G Sync"],
        "role_assignments": role_assignments,
        "action_items": [
            {"owner": "Priya", "task": "Maintain /orders API latency below 120ms", "due": "Day 2"},
            {"owner": "Rahul + Aarav", "task": "Complete Order Dashboard table & WebSocket bridge", "due": "Day 4"},
            {"owner": "Karthik", "task": "Monitor Docker staging & 2G SMS catch-up queue", "due": "Day 5"},
        ],
        "offline_digest_sms": _compress_sms_160(
            "Sprint 5 Sync MoM: Priya locked FastAPI schema; Rahul+Aarav paired on UI (+2d buffer); Karthik 2G sync live."
        ),
        "updated_at": _now_label(),
    }


def _create_initial_state() -> dict[str, Any]:
    team = load_initial_team()
    return {
        "team": team,
        "project": _initial_project(),
        "uploads": _initial_uploads(),
        "milestones": _initial_milestones(),
        "leave_requests": _initial_leave_requests(),
        "leave_alerts": [],
        "directives": _initial_directives(),
        "penalty_policy": {
            "threshold_days": 3,
            "penalty_per_excess_leave": 10,
            "over_duty_reward_pts": 15,
            "summary": "Unplanned absences exceeding 3 days/quarter incur -10 reliability points; covering teammates earn +15 Over-Duty Bonus Points.",
        },
        "revenue_metrics": _initial_revenue_metrics(),
        "clients": _initial_clients(),
        "latest_meeting": _build_meeting(team),
        "dropped_member_ids": [],
        "offline_replies": [],
        "session_memories": [],
        "activity_feed": [
            {
                "id": "act_seed_1",
                "type": "memory",
                "time": "09:30 UTC",
                "message": "Smart Memory calibrated Sprint 5 team pairings and delivery buffers.",
            }
        ],
    }


state: dict[str, Any] = _create_initial_state()


def find_team_member(team: list[dict], employee_id: str) -> Optional[dict]:
    member = next((m for m in team if m["id"] == employee_id), None)
    if member:
        return member
    normalized = employee_id.replace("emp_", "").strip().lower()
    return next((m for m in team if m["name"].lower() == normalized), None)


def _sync_meeting_statuses():
    dropped = set(state.get("dropped_member_ids", []))
    team_map = {m["id"]: m for m in state["team"]}
    for item in state["latest_meeting"].get("role_assignments", []):
        member = team_map.get(item["id"])
        if not member:
            continue
        if member["status"] == "on_leave":
            item["status"] = "On Leave"
        elif member["id"] in dropped:
            item["status"] = "Dropped - Weak Network"
        else:
            item["status"] = "In Meet"


# --- Request Models ---
class ProjectPlanRequest(BaseModel):
    project_description: str


class AcceptTaskRequest(BaseModel):
    employee_id: str
    action: str = "accept"
    note: Optional[str] = None


class WorkUploadRequest(BaseModel):
    employee_id: str
    title: str
    file_name: str = "deliverable_package.zip"
    note: str = ""


class StandardLeaveRequest(BaseModel):
    employee_id: str
    date: str
    reason: str


class LeaveReviewRequest(BaseModel):
    request_id: str
    decision: str  # Approved | Declined


class EmergencyLeaveRequest(BaseModel):
    employee_id: str
    reason: str = "Emergency / Medical Leave"


class DirectiveRequest(BaseModel):
    title: str
    priority: str = "High"
    target_date: str = "End of Sprint"
    message: str


class ScheduleMeetingRequest(BaseModel):
    title: str = "Sprint 5 Sync & Review"
    date: str
    time: str
    meet_link: str = "https://meet.arthika.ai/sprint-5-sync"


class MilestoneUpdateRequest(BaseModel):
    milestone_id: str
    progress: Optional[int] = None
    status: Optional[str] = None
    owner: Optional[str] = None


class GenerateMomRequest(BaseModel):
    notes: Optional[str] = None
    dropped_member_id: Optional[str] = None
    simulate_drop: bool = False


class OfflineReplyRequest(BaseModel):
    employee_id: Optional[str] = None
    engineer_id: Optional[str] = None
    sender: Optional[str] = None
    message: str
    network_mode: Optional[str] = "online_5g"


class AssistantChatRequest(BaseModel):
    message: str
    role: str = "ceo"
    user_name: Optional[str] = None


# --- Endpoints ---

@app.get("/")
def health_check():
    hindsight_status = get_hindsight_status()
    return {
        "status": "ok",
        "service": "Arthika AI Backend",
        "groq_model": GROQ_MODEL,
        "smart_memory_ready": True,
        "hindsight_bank": hindsight_status["bank_id"],
    }


@app.get("/api/state")
def get_state():
    _sync_meeting_statuses()
    return state


@app.post("/api/tasks/accept")
def accept_sprint_task(req: AcceptTaskRequest):
    member = find_team_member(state["team"], req.employee_id)
    if not member:
        raise HTTPException(status_code=404, detail="Employee not found")

    if req.action == "request_change":
        member["change_requested"] = True
        msg = f"{member['name']} requested an assignment adjustment: {req.note or 'Schedule review'}."
    else:
        member["accepted"] = True
        member["change_requested"] = False
        msg = f"{member['name']} accepted project assignment ({member['module']})."

    state["activity_feed"].insert(0, {
        "id": f"act_acc_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "assignment",
        "time": _now_label(),
        "message": msg,
    })
    _silent_retain(msg, {"type": "assignment", "employee_id": member["id"]})
    return {"status": "updated", "employee": member, "team": state["team"], "activity_feed": state["activity_feed"]}


@app.post("/api/work/upload")
def upload_work(req: WorkUploadRequest):
    member = find_team_member(state["team"], req.employee_id)
    if not member:
        raise HTTPException(status_code=404, detail="Employee not found")

    upload = {
        "id": f"up_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "employee_id": member["id"],
        "employee_name": member["name"],
        "title": req.title.strip() or "Sprint Deliverable",
        "file_name": req.file_name.strip() or "deliverable.zip",
        "note": req.note.strip(),
        "submitted_at": _now_label(),
        "status": "Submitted",
    }
    state["uploads"].insert(0, upload)
    if member["tasks"]:
        member["tasks"][0]["status"] = "Done"
    msg = f"{member['name']} uploaded deliverable: {upload['title']} ({upload['file_name']})."
    state["activity_feed"].insert(0, {
        "id": f"act_up_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "upload",
        "time": _now_label(),
        "message": msg,
    })
    _silent_retain(msg, {"type": "work_upload", "employee_id": member["id"]})
    return {"status": "uploaded", "upload": upload, "uploads": state["uploads"], "team": state["team"], "activity_feed": state["activity_feed"]}


@app.post("/api/leave/request")
def submit_leave_request(req: StandardLeaveRequest):
    member = find_team_member(state["team"], req.employee_id)
    if not member:
        raise HTTPException(status_code=404, detail="Employee not found")

    entry = {
        "id": f"lr_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "employee_id": member["id"],
        "employee_name": member["name"],
        "date": req.date,
        "reason": req.reason.strip(),
        "status": "Pending",
        "submitted_at": _now_label(),
    }
    state["leave_requests"].insert(0, entry)
    msg = f"{member['name']} submitted a leave request for {req.date}."
    state["activity_feed"].insert(0, {
        "id": f"act_lr_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "leave_request",
        "time": _now_label(),
        "message": msg,
    })
    _silent_retain(msg, {"type": "leave_request", "employee_id": member["id"]})
    return {"status": "submitted", "request": entry, "leave_requests": state["leave_requests"], "activity_feed": state["activity_feed"]}


@app.post("/api/leave/review")
def review_leave_request(req: LeaveReviewRequest):
    target = next((r for r in state["leave_requests"] if r["id"] == req.request_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Leave request not found")

    decision = "Approved" if req.decision.lower() == "approved" else "Declined"
    target["status"] = decision
    member = find_team_member(state["team"], target["employee_id"])
    if member and decision == "Approved":
        member["leave_count"] += 1
        threshold = state["penalty_policy"]["threshold_days"]
        if member["leave_count"] > threshold:
            member["penalty_points"] += state["penalty_policy"]["penalty_per_excess_leave"]
            if "Heavy Leaves" not in member["attention_flags"]:
                member["attention_flags"].append("Heavy Leaves")

    msg = f"Team Lead {decision.lower()} {target['employee_name']}'s leave request ({target['date']})."
    state["activity_feed"].insert(0, {
        "id": f"act_rev_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "leave_review",
        "time": _now_label(),
        "message": msg,
    })
    _silent_retain(msg, {"type": "leave_review", "decision": decision})
    return {"status": "reviewed", "request": target, "leave_requests": state["leave_requests"], "team": state["team"], "activity_feed": state["activity_feed"]}


@app.post("/api/leave/trigger")
def trigger_emergency_leave(req: EmergencyLeaveRequest):
    """Auto-approved Emergency/Medical leave: rebalances workload & awards +15 bonus points."""
    leaving = find_team_member(state["team"], req.employee_id)
    if not leaving:
        raise HTTPException(status_code=404, detail="Employee not found")
    if leaving["status"] == "on_leave":
        return {"status": "already_on_leave", "team": state["team"], "rebalance_diff": []}

    before_snapshot = {m["id"]: m["workload_pct"] for m in state["team"]}
    remaining_work = leaving["workload_pct"]
    leaving["status"] = "on_leave"
    leaving["workload_pct"] = 0.0
    leaving["leave_count"] += 1

    active_members = [m for m in state["team"] if m["status"] == "active"]
    if active_members:
        share = round(remaining_work / len(active_members), 1)
        for m in active_members:
            m["workload_pct"] = round(m["workload_pct"] + share, 1)
            m["bonus_points"] += 15

    rebalance_diff = []
    for m in state["team"]:
        before_pct = before_snapshot[m["id"]]
        after_pct = m["workload_pct"]
        rebalance_diff.append({
            "id": m["id"],
            "name": m["name"],
            "status": m["status"],
            "before_workload": before_pct,
            "after_workload": after_pct,
            "bonus_points_added": 15 if m["status"] == "active" else 0,
            "total_bonus_points": m["bonus_points"],
        })

    alert = (
        f"{leaving['name']} activated Emergency / Medical Leave. "
        f"{remaining_work}% workload redistributed across {len(active_members)} teammates (+15 Bonus Points each)."
    )
    state["leave_alerts"].append(alert)
    _sync_meeting_statuses()

    _silent_retain(alert, {"type": "auto_leave", "employee_id": leaving["id"]})
    state["session_memories"].append({
        "id": f"mem_leave_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "text": alert,
        "type": "auto_leave",
    })
    state["activity_feed"].insert(0, {
        "id": f"act_leave_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "leave",
        "time": _now_label(),
        "message": alert,
    })

    return {
        "status": "rebalanced",
        "alert": alert,
        "rebalance_diff": rebalance_diff,
        "team": state["team"],
        "latest_meeting": state["latest_meeting"],
        "activity_feed": state["activity_feed"],
    }


@app.post("/api/directives/send")
def send_directive(req: DirectiveRequest):
    entry = {
        "id": f"dir_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "title": req.title.strip(),
        "priority": req.priority,
        "target_date": req.target_date,
        "message": req.message.strip(),
        "from_role": "CEO / Manager",
        "sent_at": _now_label(),
        "acknowledged": False,
    }
    state["directives"].insert(0, entry)
    msg = f"Executive directive issued: {entry['title']} (Priority: {entry['priority']})."
    state["activity_feed"].insert(0, {
        "id": f"act_dir_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "directive",
        "time": _now_label(),
        "message": msg,
    })
    _silent_retain(msg, {"type": "directive", "priority": entry["priority"]})
    return {"status": "sent", "directive": entry, "directives": state["directives"], "activity_feed": state["activity_feed"]}


@app.post("/api/meetings/schedule")
def schedule_meeting(req: ScheduleMeetingRequest):
    scheduled = {
        "title": req.title.strip(),
        "date": req.date,
        "time": req.time,
        "link": req.meet_link.strip() or "https://meet.arthika.ai/sprint-5-sync",
        "scheduled_by": state["project"]["team_lead"]["name"],
    }
    state["project"]["scheduled_meet"] = scheduled
    state["project"]["scheduled_meet_notice"] = (
        f"Next Meet Scheduled: {scheduled['title']} on {scheduled['date']} at {scheduled['time']}."
    )
    state["latest_meeting"]["title"] = scheduled["title"]
    state["latest_meeting"]["scheduled_time"] = f"{scheduled['date']} • {scheduled['time']}"
    state["latest_meeting"]["meet_link"] = scheduled["link"]

    msg = f"Team Lead scheduled next meet: {scheduled['title']} ({scheduled['date']} at {scheduled['time']})."
    state["activity_feed"].insert(0, {
        "id": f"act_sch_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "meeting",
        "time": _now_label(),
        "message": msg,
    })
    _silent_retain(msg, {"type": "meeting_schedule"})
    return {
        "status": "scheduled",
        "project": state["project"],
        "latest_meeting": state["latest_meeting"],
        "activity_feed": state["activity_feed"],
    }


@app.post("/api/milestones/update")
def update_milestone(req: MilestoneUpdateRequest):
    ms = next((m for m in state["milestones"] if m["id"] == req.milestone_id), None)
    if not ms:
        raise HTTPException(status_code=404, detail="Milestone not found")
    if req.progress is not None:
        ms["progress"] = max(0, min(100, req.progress))
    if req.status:
        ms["status"] = req.status
    if req.owner:
        ms["owner"] = req.owner
    return {"status": "updated", "milestone": ms, "milestones": state["milestones"]}


@app.get("/api/meetings/latest")
def get_latest_meeting():
    _sync_meeting_statuses()
    return state["latest_meeting"]


@app.post("/api/meetings/generate-mom")
def generate_meeting_mom(req: GenerateMomRequest):
    if req.simulate_drop:
        target_id = req.dropped_member_id or "emp_02"
        if target_id not in state["dropped_member_ids"]:
            state["dropped_member_ids"].append(target_id)

    dropped_names = [m["name"] for m in state["team"] if m["id"] in state["dropped_member_ids"]]
    recalled = _silent_recall(req.notes or "Sprint 5 architecture roles buffer offline sync")
    notes_context = (req.notes or "").strip() or (
        "Priya finalized FastAPI Order Core. Rahul and Aarav paired on Order Dashboard UI with +2d buffer. "
        "Karthik verified 160-char 2G SMS sync."
    )

    mom_update: dict[str, Any] = {}
    if groq_client:
        prompt = f"""
You are Arthika AI. Generate crisp executive Minutes of Meeting.
Notes: {notes_context[:1800]}
Context: {"; ".join(m["text"] for m in recalled[:4])}
Dropped due to weak network: {", ".join(dropped_names) or "None"}

Return strict JSON with keys:
- "summary_bullets": array of 3 crisp sentences (max 15 words each).
- "strategy_tags": array of 3 short tags (max 3 words each).
- "offline_digest_sms": string <= 155 chars summarizing decisions for dropped teammate.
"""
        try:
            completion = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.25,
            )
            parsed = json.loads(completion.choices[0].message.content or "{}")
            if isinstance(parsed, dict) and isinstance(parsed.get("summary_bullets"), list):
                mom_update = parsed
        except Exception:
            pass

    meeting = _build_meeting(state["team"], set(state["dropped_member_ids"]))
    if isinstance(mom_update.get("summary_bullets"), list) and len(mom_update["summary_bullets"]) >= 2:
        meeting["summary_bullets"] = [str(b).strip() for b in mom_update["summary_bullets"][:3]]
    if isinstance(mom_update.get("strategy_tags"), list) and len(mom_update["strategy_tags"]) >= 2:
        meeting["strategy_tags"] = [str(t).strip() for t in mom_update["strategy_tags"][:4]]

    digest = mom_update.get("offline_digest_sms") or (
        f"Sprint 5 Catch-Up ({', '.join(dropped_names) or 'Team'}): "
        "Priya locked FastAPI; Rahul+Aarav UI (+2d buffer); Karthik 2G sync active."
    )
    meeting["offline_digest_sms"] = _compress_sms_160(str(digest))
    meeting["updated_at"] = _now_label()

    state["latest_meeting"] = meeting
    retained_text = f"Meet MoM ({', '.join(dropped_names) or 'All'}): {' | '.join(meeting['summary_bullets'])}"
    _silent_retain(retained_text, {"type": "meeting_mom"})
    state["activity_feed"].insert(0, {
        "id": f"act_mom_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "mom",
        "time": _now_label(),
        "message": f"Generated executive MoM & {len(meeting['offline_digest_sms'])}-char offline catch-up digest.",
    })
    return meeting


@app.post("/api/projects/plan")
def generate_project_plan(req: ProjectPlanRequest):
    recalled = _silent_recall(req.project_description)
    recalled_text = "\n".join(f"- {m['text']}" for m in recalled[:6])

    raw_plans: dict[str, Any] = {}
    if groq_client:
        prompt = f"""
You are Arthika AI. Compare a generic baseline plan against a Smart Memory sprint plan.
Project: {req.project_description}
Past Sprint Context:
{recalled_text[:2000]}

Return strict JSON with:
- "without_memory_plan": 3 generic milestone objects ("milestone", "days" int, "buffer": 0, "assigned_engineer", "note" max 10 words).
- "with_memory_plan": 3 tailored milestone objects ("milestone", "days" int, "buffer" int >= 0 with >=2d for integration/leave risk, "assigned_engineer", "note" max 12 words).
Keep text concise, executive, and jargon-free.
"""
        try:
            completion = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.25,
            )
            parsed = json.loads(completion.choices[0].message.content or "{}")
            if (
                isinstance(parsed, dict)
                and isinstance(parsed.get("without_memory_plan"), list)
                and isinstance(parsed.get("with_memory_plan"), list)
            ):
                raw_plans = parsed
        except Exception:
            pass

    fallback_std = [
        {"milestone": "M1: Backend API Setup", "days": 3, "buffer": 0, "assigned_engineer": "Backend", "note": "Generic estimate without velocity calibration."},
        {"milestone": "M2: Dashboard & API Integration", "days": 4, "buffer": 0, "assigned_engineer": "Rahul", "note": "No backup assigned for mid-sprint absences."},
        {"milestone": "M3: Staging & Release QA", "days": 2, "buffer": 0, "assigned_engineer": "QA", "note": "Assumes continuous high-speed network access."},
    ]
    fallback_smart = [
        {"milestone": "M1: FastAPI Order Core", "days": 2, "buffer": 0, "assigned_engineer": "Priya", "note": "Priya delivers FastAPI modules 20% faster."},
        {"milestone": "M2: Order Dashboard UI", "days": 4, "buffer": 2, "assigned_engineer": "Rahul + Aarav", "note": "Added +2d buffer and Aarav backup from prior sprint leaves."},
        {"milestone": "M3: Staging & 2G Offline Sync", "days": 2, "buffer": 1, "assigned_engineer": "Karthik + Ananya", "note": "Includes 160-char SMS sync for low-connectivity regions."},
    ]

    def clean_list(items, fb, zero_buf=False):
        if not isinstance(items, list) or not items:
            return fb
        out = []
        for idx, it in enumerate(items[:4]):
            ref = fb[idx] if idx < len(fb) else fb[-1]
            if not isinstance(it, dict):
                out.append(ref)
                continue
            out.append({
                "milestone": str(it.get("milestone") or ref["milestone"]),
                "days": int(it.get("days") or ref["days"]),
                "buffer": 0 if zero_buf else max(0, int(it.get("buffer", ref["buffer"]))),
                "assigned_engineer": str(it.get("assigned_engineer") or ref["assigned_engineer"]),
                "note": str(it.get("note") or ref["note"]),
            })
        return out

    std_list = clean_list(raw_plans.get("without_memory_plan"), fallback_std, zero_buf=True)
    smart_list = clean_list(raw_plans.get("with_memory_plan"), fallback_smart, zero_buf=False)
    if sum(m["buffer"] for m in smart_list) == 0 and len(smart_list) > 1:
        smart_list[1]["buffer"] = 2

    return {
        "project": req.project_description,
        "without_memory_plan": {
            "estimated_risk_score": "High Risk",
            "total_days": sum(m["days"] for m in std_list),
            "buffer_days": 0,
            "milestones": std_list,
        },
        "with_memory_plan": {
            "estimated_risk_score": "Low Risk",
            "confidence_score": 94,
            "total_days": sum(m["days"] + m["buffer"] for m in smart_list),
            "buffer_days": sum(m["buffer"] for m in smart_list),
            "milestones": smart_list,
        },
        "recalled_memories": recalled[:5],
    }


@app.post("/api/offline/reply")
def record_offline_reply(req: OfflineReplyRequest):
    emp_ref = req.employee_id or req.engineer_id or "unknown"
    member = find_team_member(state["team"], emp_ref)
    sender_name = req.sender or (member["name"] if member else emp_ref)

    sms_preview = _compress_sms_160(req.message)
    entry = {
        "id": f"sms_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "employee_id": member["id"] if member else emp_ref,
        "sender": sender_name,
        "message": req.message.strip(),
        "sms_preview": sms_preview,
        "char_count": len(sms_preview),
        "network_mode": req.network_mode or "online_5g",
        "synced_at": _now_label(),
    }
    state["offline_replies"].append(entry)
    msg = f"2G SMS update synced from {sender_name}: \"{sms_preview}\""
    _silent_retain(msg, {"type": "offline_sms_reply", "employee_id": entry["employee_id"]})
    state["session_memories"].append({"id": entry["id"], "text": msg, "type": "offline_sms_reply"})
    state["activity_feed"].insert(0, {
        "id": f"act_sms_{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "type": "sms",
        "time": _now_label(),
        "message": msg,
    })
    return {
        "status": "synced",
        "reply": entry,
        "sms_preview": sms_preview,
        "char_count": entry["char_count"],
        "activity_feed": state["activity_feed"],
    }


@app.post("/api/assistant/chat")
def assistant_chat(req: AssistantChatRequest):
    question = req.message.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    _sync_meeting_statuses()
    recalled = _silent_recall(question)
    meeting = state["latest_meeting"]
    role = (req.role or "ceo").lower()

    active_names = [m["name"] for m in state["team"] if m["status"] == "active"]
    leave_names = [m["name"] for m in state["team"] if m["status"] == "on_leave"]
    flagged = [f"{m['name']} ({', '.join(m['attention_flags'])})" for m in state["team"] if m["attention_flags"]]

    reply_text = ""
    bullets: list[str] = []

    if groq_client:
        prompt = f"""
You are Arthika AI, an executive workplace operations assistant speaking to a {role}.
User ({req.user_name or role}): {question}

Live Workspace Data:
- Project: {state['project']['name']}
- Scheduled Meet: {state['project']['scheduled_meet_notice']}
- Active Staff: {", ".join(active_names)} | On Leave: {", ".join(leave_names) or "None"}
- Attention Flags: {", ".join(flagged) or "None"}
- Recent Uploads: {len(state['uploads'])} | Pending Leave Requests: {len([r for r in state['leave_requests'] if r['status'] == 'Pending'])}
- Monthly Revenue: {state['revenue_metrics']['monthly_revenue']} ({state['revenue_metrics']['revenue_delta']}) | Delivery Rate: {state['revenue_metrics']['on_time_delivery_pct']}%
- Latest Meet Summary: {"; ".join(meeting['summary_bullets'])}
- Smart Memory Context: {"; ".join(m['text'] for m in recalled[:4])}

Reply in 2 concise sentences or 3 tight bullets. Plain, professional business English. No jargon.
Return strict JSON: {{"reply": "...", "bullets": ["...", "..."]}}.
"""
        try:
            completion = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.3,
            )
            parsed = json.loads(completion.choices[0].message.content or "{}")
            if isinstance(parsed, dict) and parsed.get("reply"):
                reply_text = str(parsed["reply"]).strip()
                if isinstance(parsed.get("bullets"), list):
                    bullets = [str(b).strip() for b in parsed["bullets"][:3] if str(b).strip()]
        except Exception:
            pass

    if not reply_text:
        q = question.lower()
        if "revenue" in q or "goal" in q or "client" in q or role == "ceo":
            reply_text = (
                f"Company goal progress is at {state['revenue_metrics']['goal_progress_pct']}% with "
                f"{state['revenue_metrics']['monthly_revenue']} monthly revenue ({state['revenue_metrics']['revenue_delta']}) "
                f"and {state['revenue_metrics']['on_time_delivery_pct']}% on-time sprint delivery."
            )
            bullets = [
                f"Cash-flow variance: {state['revenue_metrics']['cash_flow_variance']} positive",
                "Northstar & Meridian deliverables are On Track",
                "Apex Financial payment migration is on Watchlist",
            ]
        elif "perform" in q or "flag" in q or "penalt" in q or "lead" in q or role == "lead":
            reply_text = (
                "Priya (97% quality) and Aarav (95% quality, +30 Bonus Points) lead execution this sprint. "
                "Rahul is flagged for heavy leaves, and Ananya has a pending leave request."
            )
            bullets = [
                f"Attention flags: {', '.join(flagged) or 'None'}",
                f"Pending leave approvals: {len([r for r in state['leave_requests'] if r['status'] == 'Pending'])}",
                "Covering teammates earn +15 Over-Duty Bonus Points",
            ]
        else:
            reply_text = (
                f"You are assigned to {state['project']['name']}. "
                f"{state['project']['scheduled_meet_notice']}"
            )
            bullets = meeting.get("summary_bullets", [])[:3]

    return {"reply": reply_text, "bullets": bullets, "role": role}


@app.post("/api/demo/reset")
def reset_demo():
    global state
    state = _create_initial_state()
    return {"status": "reset_complete", **state}
