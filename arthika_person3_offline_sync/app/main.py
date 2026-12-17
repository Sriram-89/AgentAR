import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

try:
    from groq import Groq
except ImportError:
    Groq = None

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.getenv("DATA_DIR", BASE_DIR / "data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)
OUTBOX_FILE = DATA_DIR / "outbox.json"
REPLIES_FILE = DATA_DIR / "replies.json"
ACTIVITY_FILE = DATA_DIR / "activity_feed.json"

app = FastAPI(title="Arthika AI - Offline Sync API", version="1.0.0")

allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class MeetingRequest(BaseModel):
    notes: str = Field(min_length=1, max_length=30000)
    meeting_id: Optional[str] = None
    recipients: list[str] = Field(default_factory=list)

class ReplyRequest(BaseModel):
    engineer_id: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=1, max_length=1000)
    meeting_id: Optional[str] = None

def read_json(path: Path):
    if not path.exists():
        return []
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []

def write_json(path: Path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False), encoding="utf-8")

def sms_safe(text: str) -> str:
    # Keep the demo within 160 Python characters. Remove line breaks and extra spaces.
    text = " ".join(text.replace("\n", " ").split()).strip()
    if len(text) <= 160:
        return text
    clipped = text[:157].rsplit(" ", 1)[0].rstrip()
    return (clipped or text[:157]) + "..."

def groq_summary(notes: str) -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if api_key and Groq is not None:
        try:
            client = Groq(api_key=api_key)
            response = client.chat.completions.create(
                model=os.getenv("GROQ_MODEL", "qwen/qwen3-32b"),
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "Summarize meeting notes as ONE plain-text SMS. "
                            "Maximum 150 characters before final safety check. "
                            "Prioritize decisions, owners, deadlines and action items. "
                            "Do not add facts. No quotes, bullets or explanation."
                        ),
                    },
                    {"role": "user", "content": notes},
                ],
                temperature=0.2,
                max_tokens=100,
            )
            content = response.choices[0].message.content or ""
            # Some reasoning models may include surrounding whitespace.
            content = content.strip()
            if content:
                return sms_safe(content)
        except Exception:
            # The local demo remains usable if Groq is temporarily unavailable.
            pass

    # Offline/demo fallback. This is not AI summarization; it keeps the endpoint usable.
    return sms_safe(notes)

@app.get("/")
def home():
    return {"service": "Arthika AI Offline Sync", "status": "running"}

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/api/offline/summarize-meeting")
def summarize_meeting(request: MeetingRequest):
    summary = groq_summary(request.notes)
    if not summary:
        raise HTTPException(status_code=422, detail="Could not create an SMS summary")

    item = {
        "id": str(uuid4()),
        "meeting_id": request.meeting_id,
        "recipients": request.recipients,
        "sms_summary": summary,
        "character_count": len(summary),
        "status": "queued",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    outbox = read_json(OUTBOX_FILE)
    outbox.append(item)
    write_json(OUTBOX_FILE, outbox)
    return {"message": "SMS summary added to simulated offline outbox", **item}

@app.get("/api/offline/outbox")
def get_outbox():
    return {"messages": read_json(OUTBOX_FILE)}

@app.post("/api/offline/reply")
def receive_reply(request: ReplyRequest):
    reply = {
        "id": str(uuid4()),
        "engineer_id": request.engineer_id,
        "meeting_id": request.meeting_id,
        "message": request.message.strip(),
        "received_at": datetime.now(timezone.utc).isoformat(),
    }

    replies = read_json(REPLIES_FILE)
    replies.append(reply)
    write_json(REPLIES_FILE, replies)

    feed = read_json(ACTIVITY_FILE)
    feed.append({
        "type": "offline_engineer_reply",
        "title": f"Reply from {request.engineer_id}",
        "message": request.message.strip(),
        "meeting_id": request.meeting_id,
        "created_at": reply["received_at"],
        "reply_id": reply["id"],
    })
    write_json(ACTIVITY_FILE, feed)

    hindsight = {"status": "not_configured"}
    # Optional adapter: set HINDSIGHT_ADAPTER=your_module:store_sprint_event
    # The function should accept one dictionary argument containing the event.
    adapter_path = os.getenv("HINDSIGHT_ADAPTER", "").strip()
    if adapter_path:
        try:
            import importlib
            module_name, function_name = adapter_path.split(":", 1)
            adapter = getattr(importlib.import_module(module_name), function_name)
            adapter({
                "event_type": "offline_engineer_commitment",
                "engineer_id": request.engineer_id,
                "meeting_id": request.meeting_id,
                "commitment": request.message.strip(),
                "timestamp": reply["received_at"],
            })
            hindsight = {"status": "stored"}
        except Exception as exc:
            hindsight = {"status": "error", "detail": str(exc)}

    return {
        "message": "Reply saved and added to Team Lead activity feed",
        "reply": reply,
        "hindsight": hindsight,
    }

@app.get("/api/offline/replies")
def get_replies():
    return {"replies": read_json(REPLIES_FILE)}

@app.get("/api/offline/activity")
def get_activity():
    return {"activity": read_json(ACTIVITY_FILE)}
