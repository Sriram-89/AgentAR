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
                                          | HTTP / JSON (REST API)
                                          v
+-----------------------------------------------------------------------------------+
|                         FastAPI Backend (port 8000)                               |
|                              (backend/main.py)                                    |
|                                                                                   |
|  POST /api/projects/plan   POST /api/tasks/accept   POST /api/leave/trigger       |
|  GET  /api/state           POST /api/demo/reset     GET  /                        |
+-----------------------+-----------------------------------+-----------------------+
                        |                                   |
                        v                                   v
      +-----------------------------------+   +-----------------------------------+
      |  Hindsight Memory Service         |   |  Groq LLM (qwen/qwen3-32b)        |
      |  (backend/memory_service.py)      |   |  - Generates Baseline vs.         |
      |  - Bank: arthika-ai-sprint-bank   |   |    Hindsight-enhanced plans       |
      |  - retain() & recall()            |   |  - Built-in deterministic         |
      +-----------------+-----------------+   |    fallback when key unset        |
                        |                     +-----------------------------------+
                        | seeded from
                        v
      +-----------------------------------+   +-----------------------------------+
      |  Historical Sprint Seed Data      |   |  Offline SMS Sync Service         |
      |  (docs/sprint_history.json)       |   |  (arthika_person3_offline_sync/)  |
      |  - 6 engineers & Sprints 1–4      |   |  - 160-char meeting summaries     |
      +-----------------------------------+   |  - JSON outbox, replies & feed    |
                                              +-----------------------------------+
```

---

## Repository Structure

| Folder | Description |
| --- | --- |
| `backend/` | Core FastAPI server (`main.py`) and Hindsight Cloud memory integration (`memory_service.py`). Handles Sprint 5 plan comparison (`POST /api/projects/plan`), opt-in task acceptance, zero-delay auto-leave workload re-balancing (+15 bonus points), and demo state reset. |
| `frontend/` | React 18 + Vite + Tailwind CSS v4 web application featuring **Employee Workspace**, **Team Lead Command Center**, and the **Hindsight Memory Brain** (`MemoryVisualizer.jsx` inside `MemoryBrainView.jsx`) for side-by-side Baseline vs. Hindsight plan comparison. |
| `arthika_person3_offline_sync/` | Standalone FastAPI microservice simulating low-bandwidth 160-character SMS meeting summaries (`POST /api/offline/summarize-meeting`), engineer SMS replies (`POST /api/offline/reply`), local JSON persistence (`data/`), and optional Hindsight adapter hooks. |
| `docs/` | Seed data and project documentation (`sprint_history.json`) containing the 6-engineer roster and Sprint 1–4 historical events used to populate Hindsight Memory. |

---

## Getting Started

### 1. Run the Backend (`backend/`)

Ensure Python 3.10+ is installed along with the required packages (`fastapi`, `uvicorn`, `groq`, `hindsight-client`, `pydantic`). Set your API keys as environment variables—**never hardcode keys in source files**.

**PowerShell (Windows):**
```powershell
cd backend
$env:HINDSIGHT_API_KEY="your_hindsight_api_key"
$env:GROQ_API_KEY="your_groq_api_key"

# (Optional, first-time setup) Seed Sprints 1-4 and engineer profiles into Hindsight:
python memory_service.py

# Start the FastAPI server on port 8000:
python -m uvicorn main:app --reload --port 8000
```

**macOS / Linux (bash/zsh):**
```bash
cd backend
export HINDSIGHT_API_KEY="your_hindsight_api_key"
export GROQ_API_KEY="your_groq_api_key"

# (Optional, first-time setup) Seed Sprints 1-4 and engineer profiles into Hindsight:
python memory_service.py

# Start the FastAPI server on port 8000:
python -m uvicorn main:app --reload --port 8000
```

> **Note:** If `GROQ_API_KEY` is omitted, `backend/main.py` automatically falls back to a deterministic Sprint 5 comparison plan so the UI remains testable. A valid `HINDSIGHT_API_KEY` is required for `recall_project_context` and `store_sprint_event`.

---

### 2. Run the Frontend (`frontend/`)

Requires Node.js 18+.

```bash
cd frontend
npm install && npm run dev
```

Open the local Vite dev server URL printed in the terminal (typically `http://localhost:5173`), then open the **Hindsight Memory Brain** tab to run the Sprint 5 Baseline vs. Hindsight comparison against `POST http://127.0.0.1:8000/api/projects/plan`.

---

### 3. (Optional) Run the Offline SMS Sync Service (`arthika_person3_offline_sync/`)

See [`arthika_person3_offline_sync/README.md`](arthika_person3_offline_sync/README.md) for dedicated setup instructions, `.env.example` configuration, and `pytest` tests for the simulated 160-character SMS outbox and reply endpoints.
