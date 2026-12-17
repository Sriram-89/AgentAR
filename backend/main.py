import json
import os
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq

# Person 1 Hindsight Memory functions
try:
    from memory_service import store_sprint_event, recall_project_context
except ImportError:
    from backend.memory_service import store_sprint_event, recall_project_context

app = FastAPI(title="Arthika AI — Backend & Re-balancer API")

# Allow React Frontend (Person 4 & 5) on Vite dev server to call this API
DEFAULT_CORS_ORIGINS = (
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
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Groq Client setup
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

SPRINT_HISTORY_PATH = Path(__file__).resolve().parent.parent / "docs" / "sprint_history.json"


# Lightweight in-memory state for live demo
def load_initial_team():
    with open(SPRINT_HISTORY_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    team = []
    for m in data["team"]:
        team.append({
            **m,
            "status": "active",          # active | on_leave
            "accepted": False,
            "workload_pct": round(100 / len(data["team"]), 1),
            "bonus_points": 0,
        })
    return team


def find_team_member(team: list, employee_id: str):
    """Matches either canonical ID (emp_02) or UI slug (emp_rahul)."""
    member = next((m for m in team if m["id"] == employee_id), None)
    if member:
        return member
    normalized = employee_id.replace("emp_", "").strip().lower()
    return next((m for m in team if m["name"].lower() == normalized), None)


state = {
    "team": load_initial_team(),
    "milestones": [],
    "leave_alerts": [],
    "offline_replies": [],
}


# --- Request Models ---
class ProjectPlanRequest(BaseModel):
    project_description: str


class AcceptTaskRequest(BaseModel):
    employee_id: str


class LeaveRequest(BaseModel):
    employee_id: str
    reason: str = "Medical / Wellness Leave"


class OfflineReplyRequest(BaseModel):
    employee_id: Optional[str] = None
    engineer_id: Optional[str] = None
    sender: Optional[str] = None
    meeting_id: Optional[str] = None
    message: str


# --- Endpoints ---

@app.get("/")
def health_check():
    return {"status": "ok", "service": "Arthika AI Backend"}


@app.get("/api/state")
def get_state():
    """Returns live team workload, milestones, leave alerts, and offline replies."""
    return state


@app.post("/api/projects/plan")
def generate_project_plan(req: ProjectPlanRequest):
    """Generates both Baseline (No Memory) and Hindsight-Enhanced Sprint 5 plans."""
    # 1. Recall past context from Hindsight (Person 1)
    try:
        memory_result = recall_project_context(req.project_description)
    except Exception as e:
        memory_result = {"recalled_memories": [], "memory_warning": str(e)}

    recalled_memories = memory_result.get("recalled_memories", [])
    recalled_text = str(recalled_memories)

    # 2. Fallback/LLM generation via Groq
    if groq_client:
        prompt = f"""
You are Arthika AI, an engineering sprint planner.
Project: {req.project_description}
Past Hindsight Memories: {recalled_text[:2500]}

Return a strict JSON object with two keys:
1. "without_memory_plan": 3 generic milestones with 0 buffer days and no engineer-specific warnings.
2. "with_memory_plan": 3 smart milestones tailored using Hindsight memories (explicitly mention adding buffer days for Rahul's past medical leave pattern, assigning Priya to FastAPI modules, and Aarav as integration backup).
Keep descriptions crisp and demo-ready.
"""
        try:
            completion = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.3,
            )
            plans = json.loads(completion.choices[0].message.content)
        except Exception as e:
            plans = {"error": str(e), "note": "Check GROQ_API_KEY"}
    else:
        plans = {
            "without_memory_plan": [
                {"milestone": "M1: Backend API Setup", "days": 3, "buffer": 0, "note": "Generic timeline"},
                {"milestone": "M2: Frontend UI & Integration", "days": 4, "buffer": 0, "note": "No backup assigned"},
                {"milestone": "M3: Testing & Deployment", "days": 2, "buffer": 0, "note": "Standard estimate"},
            ],
            "with_memory_plan": [
                {"milestone": "M1: FastAPI Core (Priya Lead)", "days": 2, "buffer": 0, "note": "Hindsight recalled Priya is 20% faster on FastAPI"},
                {"milestone": "M2: React + API Integration (Rahul + Aarav Backup)", "days": 4, "buffer": 2, "note": "Added 2-day buffer due to Rahul's Sprint 2 & 3 leave pattern"},
                {"milestone": "M3: Docker & Low-Bandwidth Sync (Karthik)", "days": 2, "buffer": 1, "note": "Includes 160-char SMS sync workflow"},
            ],
        }

    state["milestones"] = plans.get("with_memory_plan", [])
    return {
        "project": req.project_description,
        "recalled_memories": recalled_memories,
        **plans,
    }


@app.post("/api/tasks/accept")
def accept_sprint_task(req: AcceptTaskRequest):
    """Engineer opts in and accepts their sprint module."""
    member = find_team_member(state["team"], req.employee_id)
    if member:
        member["accepted"] = True
        return {"status": "accepted", "employee": member["name"]}
    raise HTTPException(status_code=404, detail="Employee not found")


@app.post("/api/leave/trigger")
def trigger_auto_leave(req: LeaveRequest):
    """1-click wellness/sick leave: auto-approves, redistributes remaining work, awards +15 bonus pts."""
    leaving = find_team_member(state["team"], req.employee_id)
    if not leaving:
        raise HTTPException(status_code=404, detail="Employee not found")
    if leaving["status"] == "on_leave":
        return {"message": f"{leaving['name']} is already on leave."}

    remaining_work = leaving["workload_pct"]
    leaving["status"] = "on_leave"
    leaving["workload_pct"] = 0.0

    active_members = [m for m in state["team"] if m["status"] == "active"]
    if active_members:
        share = round(remaining_work / len(active_members), 1)
        for m in active_members:
            m["workload_pct"] = round(m["workload_pct"] + share, 1)
            m["bonus_points"] += 15

    alert = (
        f"{leaving['name']} is on auto-approved sick leave ({req.reason}). "
        f"{remaining_work}% work redistributed equally; active teammates earned +15 Sprint Bonus Points."
    )
    state["leave_alerts"].append(alert)

    # Save back to Hindsight so the agent learns from this leave event!
    try:
        store_sprint_event(alert, {"type": "auto_leave", "employee_id": leaving["id"]})
    except Exception:
        pass

    return {
        "status": "rebalanced",
        "alert": alert,
        "team": state["team"],
    }


@app.post("/api/offline/reply")
def record_offline_reply(req: OfflineReplyRequest):
    """Syncs an engineer's low-bandwidth SMS reply to live state and Hindsight memory."""
    emp_ref = req.employee_id or req.engineer_id or "unknown"
    member = find_team_member(state["team"], emp_ref)
    sender_name = req.sender or (member["name"] if member else emp_ref)
    entry = {
        "employee_id": member["id"] if member else emp_ref,
        "sender": sender_name,
        "meeting_id": req.meeting_id,
        "message": req.message.strip(),
    }
    state["offline_replies"].append(entry)

    try:
        store_sprint_event(
            f"Offline SMS reply from {sender_name}: {entry['message']}",
            {"type": "offline_sms_reply", "employee_id": entry["employee_id"]},
        )
    except Exception:
        pass

    return {"status": "synced", "reply": entry}


@app.post("/api/demo/reset")
def reset_demo():
    """One-click reset for judges."""
    state["team"] = load_initial_team()
    state["milestones"] = []
    state["leave_alerts"] = []
    state["offline_replies"] = []
    return {"status": "reset_complete", "team": state["team"]}
