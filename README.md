# Arthika AI (AgentAR)

**Self-Learning Sprint Planning, Wellness Re-Balancing & Low-Bandwidth Co-Pilot**

Arthika AI helps engineering teams plan sprints with institutional memory rather than blind estimates. By retaining sprint outcomes, engineer velocities, wellness leave patterns, and offline SMS updates in **Hindsight Memory**, Arthika AI proactively allocates buffer days, suggests optimal module leads and backups, and symmetrically re-balances workloads when teammates take zero-delay auto-approved leave.

---

## Architecture Flow

```text
+-----------------------------------------------------------------------------------+
|                        React + Vite + Tailwind Frontend                           |
|                              (frontend/src/)                                      |
|                                                                                   |
|  [Employee Workspace]      [Team Lead Command Center]      [Hindsight Memory]     |
|   - Opt-in task accept      - Live workload & bonus pts     - MemoryVisualizer    |
|   - 1-click auto-leave      - Milestone progress tracker    - Baseline vs Smart   |
|   - 160-char SMS bridge     - Live sync & alert feed        - Recalled memories   |
+-----------------------------------------+-----------------------------------------+
                                          | HTTP / JSON (REST API -> 127.0.0.1:8000)
                                          v
+-----------------------------------------------------------------------------------+
|                         FastAPI Backend (port 8000)                               |
|                              (backend/main.py)                                    |
|                                                                                   |
|  POST /api/projects/plan   POST /api/tasks/accept    POST /api/leave/trigger      |
|  POST /api/offline/reply   GET  /api/state           POST /api/demo/reset         |
+-----------------------+-----------------------------------+-----------------------+
                        |                                   |
                        v                                   v
      +-----------------------------------+   +-----------------------------------+
      |  Hindsight Memory Service         |   |  Groq LLM (qwen/qwen3-32b)        |
      |  (backend/memory_service.py)      |   |  - Generates Baseline vs.         |
      |  - Bank: arthika-ai-sprint-bank   |   |    Hindsight-enhanced plans       |
      |  - retain() & recall()            |   |  - Built-in deterministic         |
      |  - store_offline_event() adapter  |   |    fallback when key unset        |
      +-----------------+-----------------+   +-----------------------------------+
                        |
                        | seeded from
                        v
      +-----------------------------------+   +-----------------------------------+
      |  Historical Sprint Seed Data      |   |  Offline SMS Sync Service         |
      |  (docs/sprint_history.json)       |   |  (arthika_person3_offline_sync/)  |
      |  - 6 engineers & Sprints 1–4      |   |  - 160-char meeting summaries     |
      +-----------------------------------+   |  - JSON outbox, replies & feed    |
                                              |  - Optional HINDSIGHT_ADAPTER     |
                                              +-----------------------------------+
```

---

## Team Contributions

| Role | Engineering Area | Key Modules & Deliverables |
| --- | --- | --- |
| **Person 1** | Hindsight Memory Layer & Seed Knowledge | [`backend/memory_service.py`](backend/memory_service.py), [`docs/sprint_history.json`](docs/sprint_history.json) — Hindsight Cloud `retain()` / `recall()` integration (`arthika-ai-sprint-bank`), `store_offline_event()` adapter, and 6-engineer / 4-sprint historical seed dataset. |
| **Person 2** | FastAPI Backend & Re-balancer API | [`backend/main.py`](backend/main.py), [`backend/requirements.txt`](backend/requirements.txt) — Sprint 5 comparison planner (`POST /api/projects/plan`), Groq LLM integration + deterministic fallback, opt-in task acceptance, zero-delay auto-leave workload re-balancer (+15 bonus points), offline reply sync, and CORS configuration. |
| **Person 3** | Offline / Low-Bandwidth SMS Sync | [`arthika_person3_offline_sync/`](arthika_person3_offline_sync/) (`app/main.py`, `seed_demo.py`, `tests/test_api.py`) — Standalone FastAPI microservice for 160-character SMS meeting summarization, simulated JSON outbox/replies/activity feed, `HINDSIGHT_ADAPTER` bridge, and API test suite. |
| **Person 4** | Core Frontend UI & Demo Workflows | [`frontend/src/`](frontend/src/) (`App.jsx`, `Navbar.jsx`, `EmployeeWorkspace.jsx`, `LeadDashboard.jsx`, `arthikaApi.js`) — Multi-tab React + Tailwind CSS v4 interface for engineer persona switching, opt-in sprint acceptance, 1-click auto-leave, simulated 2G SMS phone bridge, and Team Lead live workload dashboard. |
| **Person 5** | Hindsight Memory Visualizer & Docs | [`frontend/src/components/MemoryVisualizer.jsx`](frontend/src/components/MemoryVisualizer.jsx), [`frontend/src/components/MemoryBrainView.jsx`](frontend/src/components/MemoryBrainView.jsx), [`README.md`](README.md) — Interactive Sprint 5 Baseline vs. Hindsight side-by-side plan visualizer, buffer/engineer-note highlights, recalled memory cards, and full-stack documentation. |

---

## Repository Structure

| Folder | Description |
| --- | --- |
| `backend/` | Core FastAPI server (`main.py`), Hindsight Cloud memory layer (`memory_service.py`), and Python dependency manifest (`requirements.txt`). |
| `frontend/` | React 18 + Vite + Tailwind CSS v4 UI featuring **Employee Workspace**, **Team Lead Command Center**, and **Hindsight Memory Brain**. |
| `arthika_person3_offline_sync/` | Standalone offline SMS sync FastAPI service with 160-char summarization, JSON storage (`data/`), demo reset script, and `pytest` tests. |
| `docs/` | Seed data (`sprint_history.json`) containing the 6-engineer roster and Sprint 1–4 history. |

---

## Running the Full Stack Locally

> **Security Note:** Always pass `HINDSIGHT_API_KEY` and `GROQ_API_KEY` via environment variables or local `.env` files (ignored by `.gitignore`). Never commit or hardcode real API keys.

### 1. Backend (`backend/` — Port 8000)

**PowerShell (Windows):**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt

$env:HINDSIGHT_API_KEY="your_hindsight_api_key"
$env:GROQ_API_KEY="your_groq_api_key"

# Optional (first-time): seed Sprints 1-4 and engineer profiles into Hindsight
python memory_service.py

# Start the FastAPI server
python -m uvicorn main:app --reload --port 8000
```

**macOS / Linux (bash/zsh):**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

export HINDSIGHT_API_KEY="your_hindsight_api_key"
export GROQ_API_KEY="your_groq_api_key"

# Optional (first-time): seed Sprints 1-4 and engineer profiles into Hindsight
python memory_service.py

# Start the FastAPI server
python -m uvicorn main:app --reload --port 8000
```

> **Note:** If `GROQ_API_KEY` is omitted, `backend/main.py` falls back to a deterministic Sprint 5 comparison plan. If `HINDSIGHT_API_KEY` is omitted, `recall_project_context()` safely returns an empty memory list so the UI remains testable.

---

### 2. Offline SMS Sync Service (`arthika_person3_offline_sync/` — Optional Port 8001)

This standalone service simulates 160-character SMS meeting summaries and engineer replies, and optionally forwards replies to Person 1's Hindsight layer via `HINDSIGHT_ADAPTER`.

```powershell
cd arthika_person3_offline_sync
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env

# Run unit tests
pytest

# Optional: run standalone on port 8001 (with backend/ on PYTHONPATH if enabling HINDSIGHT_ADAPTER=memory_service:store_offline_event)
uvicorn app.main:app --reload --port 8001
```

---

### 3. Frontend (`frontend/` — Vite Dev Server)

Requires Node.js 18+.

```bash
cd frontend
npm install && npm run dev
```

Open the Vite URL printed in the terminal (default `http://localhost:5173`).
- Use **Employee Workspace** and **Team Lead Command Center** for the interactive sprint opt-in, auto-leave re-balancer, and 160-char SMS bridge.
- Open the **Hindsight Memory Brain** tab to run the live Sprint 5 comparison against `POST http://127.0.0.1:8000/api/projects/plan`.
- To route Employee/Lead buttons to the live FastAPI backend instead of the built-in mock demo state, set `USE_MOCK_DATA = false` in [`frontend/src/api/arthikaApi.js`](frontend/src/api/arthikaApi.js).
