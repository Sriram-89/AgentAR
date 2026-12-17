import os
import json
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq

# Person 1 Hindsight Memory functions
from memory_service import store_sprint_event, recall_project_context

app = FastAPI(title="Arthika AI — Backend & Re-balancer API")

# Allow React Frontend (Person 4 & 5) to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Groq Client setup
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "YOUR_GROQ_API_KEY_HERE")
groq_client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY != "YOUR_GROQ_API_KEY_HERE" else None

# Lightweight in-memory state for live demo
def load_initial_team():
    with open("../docs/sprint_history.json", "r", encoding="utf-8") as f:
        data = json.load(f)
    team = []
    for m in data["team"]:
        team.append({
            **m,
            "status": "active",          # active | on_leave
            "accepted": False,
            "workload_pct": round(100 / len(data["team"]), 1),
            "bonus_points": 0
        })
    return team

state = {
    "team": load_initial_team(),
    "milestones": [],
    "leave_alerts": []
}

# --- Request Models ---
class ProjectPlanRequest(BaseModel):
    project_description: str

class AcceptTaskRequest(BaseModel):
    employee_id: str

class LeaveRequest(BaseModel):
    employee_id: str
    reason: str = "Medical / Wellness Leave"

# --- Endpoints ---

@app.get("/")
def health_check():
    return {"status": "ok", "service": "Arthika AI Backend"}

@app.get("/api/state")
def get_state():
    """Returns live team workload, milestones, and leave alerts."""
    return state

@app.post("/api/projects/plan")
def generate_project_plan(req: ProjectPlanRequest):
    """Generates both Baseline (No Memory) and Hindsight-Enhanced Sprint 5 plans."""
    # 1. Recall past context from Hindsight (Person 1)
    memory_result = recall_project_context(req.project_description)
    recalled_text = str(memory_result.get("recalled_memories", ""))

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
                model="qwen/qwen3-32b",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                temperature=0.3
            )
            plans = json.loads(completion.choices[0].message.content)
        except Exception as e:
            plans = {"error": str(e), "note": "Check GROQ_API_KEY"}
    else:
        plans = {
            "without_memory_plan": [
                {"milestone": "M1: Backend API Setup", "days": 3, "buffer": 0, "note": "Generic timeline"},
                {"milestone": "M2: Frontend UI & Integration", "days": 4, "buffer": 0, "note": "No backup assigned"},
                {"milestone": "M3: Testing & Deployment", "days": 2, "buffer": 0, "note": "Standard estimate"}
            ],
            "with_memory_plan": [
                {"milestone": "M1: FastAPI Core (Priya Lead)", "days": 2, "buffer": 0, "note": "Hindsight recalled Priya is 20% faster on FastAPI"},
                {"milestone": "M2: React + API Integration (Rahul + Aarav Backup)", "days": 4, "buffer": 2, "note": "Added 2-day buffer due to Rahul's Sprint 2 & 3 leave pattern"},
                {"milestone": "M3: Docker & Low-Bandwidth Sync (Karthik)", "days": 2, "buffer": 1, "note": "Includes 160-char SMS sync workflow"}
            ]
        }

    state["milestones"] = plans.get("with_memory_plan", [])
    return {
        "project": req.project_description,
        "recalled_memories": memory_result.get("recalled_memories", []),
        **plans
    }

@app.post("/api/tasks/accept")
def accept_sprint_task(req: AcceptTaskRequest):
    """Engineer opts in and accepts their sprint module."""
    for member in state["team"]:
        if member["id"] == req.employee_id:
            member["accepted"] = True
            return {"status": "accepted", "employee": member["name"]}
    raise HTTPException(status_code=404, detail="Employee not found")

@app.post("/api/leave/trigger")
def trigger_auto_leave(req: LeaveRequest):
    """1-click wellness/sick leave: auto-approves, redistributes remaining work, awards +15 bonus pts."""
    leaving = next((m for m in state["team"] if m["id"] == req.employee_id), None)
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

    alert = f"{leaving['name']} is on auto-approved sick leave ({req.reason}). {remaining_work}% work redistributed equally; active teammates earned +15 Sprint Bonus Points."
    state["leave_alerts"].append(alert)

    # Save back to Hindsight so the agent learns from this leave event!
    try:
        store_sprint_event(alert, {"type": "auto_leave", "employee_id": leaving["id"]})
    except Exception:
        pass

    return {
        "status": "rebalanced",
        "alert": alert,
        "team": state["team"]
    }

@app.post("/api/demo/reset")
def reset_demo():
    """One-click reset for judges."""
    state["team"] = load_initial_team()
    state["milestones"] = []
    state["leave_alerts"] = []
    return {"status": "reset_complete", "team": state["team"]}