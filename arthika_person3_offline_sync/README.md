# Arthika AI — Person 3: Offline Sync & API Integration

Beginner-friendly FastAPI starter for the Person 3 assignment.

## Features

- `POST /api/offline/summarize-meeting`: summarizes meeting notes with Groq when configured, then queues the SMS in JSON.
- `GET /api/offline/outbox`: reads queued SMS messages.
- `POST /api/offline/reply`: saves an engineer reply and adds it to the Team Lead activity feed.
- `GET /api/offline/replies`: lists replies.
- `GET /api/offline/activity`: lists activity-feed events.
- Optional Hindsight adapter hook for Person 1's `store_sprint_event()` integration.
- CORS configured for a local Vite frontend.
- `seed_demo.py` resets local demo data.

**Important:** This starter simulates an offline SMS outbox using JSON. It does not deliver real SMS messages or automatically sync while a device is disconnected. Real SMS delivery needs a provider such as Twilio and credentials.

## 1. Requirements

- Python 3.10+
- VS Code
- Optional Groq API key from https://console.groq.com/

## 2. Setup on Windows

Open this folder in VS Code. In the terminal run:

```powershell
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Copy `.env.example` to `.env` and add your Groq API key. Do not commit `.env` to GitHub.

## 3. Start the API

From the project root:

```powershell
uvicorn app.main:app --reload
```

Open Swagger UI:

http://127.0.0.1:8000/docs

## 4. Test the meeting summary endpoint

In Swagger, open `POST /api/offline/summarize-meeting` and use:

```json
{
  "meeting_id": "standup-001",
  "recipients": ["engineer-02"],
  "notes": "Decision: use the shared REST response schema. Ravi will finish the API schema by 5 PM. Hema will test offline reply sync. Team will review integration tomorrow."
}
```

The response includes `sms_summary`, `character_count` and `status`. The summary is capped at 160 characters. If Groq is not configured or temporarily unavailable, a simple text fallback is used so the demo endpoint still works.

## 5. Test the reply endpoint

Use `POST /api/offline/reply`:

```json
{
  "engineer_id": "engineer-02",
  "meeting_id": "standup-001",
  "message": "Got it, API schema ready by 5 PM."
}
```

This saves the reply in `data/replies.json` and creates a Team Lead feed item in `data/activity_feed.json`.

## 6. Connect Person 1's Hindsight function

Coordinate with Person 1 before enabling this integration. Confirm the exact module path and function signature.

The adapter configured by `HINDSIGHT_ADAPTER` must be importable from the backend and accept one dictionary argument. Example `.env` setting:

```env
HINDSIGHT_ADAPTER=memory.hindsight_bridge:store_sprint_event
```

If Person 1's function expects different arguments, create a small adapter function that accepts the dictionary and calls their function using the agreed signature. Until this is configured, the reply endpoint reports `hindsight.status = not_configured`; it does not pretend the event was stored.

## 7. Reset demo data

Stop or leave the server running, then run:

```powershell
python seed_demo.py
```

This empties the local JSON demo files.

## 8. Git branch

Use your team's shared repository and agreed folder structure. Suggested branch:

```bash
git checkout -b feat/offline-sync
git add .
git commit -m "Build offline sync APIs"
git push -u origin feat/offline-sync
```

Do not merge directly into `dev` without following your team's review and integration process.

## Notes for integration

- Confirm exact request/response JSON contracts with Person 2 and Person 4.
- This starter uses local JSON files for a hackathon simulation; it is not a production database.
- JSON file writes are suitable for a single-user demo, not concurrent production traffic.
- Never share API keys in screenshots, source code, or Git commits.
