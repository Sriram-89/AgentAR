import json
import os
from pathlib import Path
from hindsight_client import Hindsight

BANK_ID = "arthika-ai-sprint-bank"
DEFAULT_HISTORY_PATH = Path(__file__).resolve().parent.parent / "docs" / "sprint_history.json"


def _get_api_key() -> str:
    key = os.getenv("HINDSIGHT_API_KEY", "").strip()
    if key == "YOUR_HINDSIGHT_API_KEY_HERE":
        return ""
    return key


def get_hindsight_status() -> dict:
    """Returns Hindsight configuration state for health telemetry."""
    has_key = bool(_get_api_key())
    return {
        "bank_id": BANK_ID,
        "has_api_key": has_key,
        "mode": "hindsight_cloud" if has_key else "local_seed_fallback",
    }


def get_hindsight_client() -> Hindsight:
    api_key = _get_api_key()
    if not api_key:
        raise RuntimeError("HINDSIGHT_API_KEY environment variable is not set.")
    return Hindsight(
        base_url="https://api.hindsight.vectorize.io",
        api_key=api_key,
    )


def load_sprint_history(json_path: str = str(DEFAULT_HISTORY_PATH)) -> dict:
    """Loads the canonical 6-engineer & 4-sprint historical seed dataset."""
    with open(json_path, "r", encoding="utf-8") as f:
        return json.load(f)


def _infer_memory_type(text: str, explicit_type: str = None) -> str:
    if explicit_type:
        return explicit_type
    lower = text.lower()
    if "leave" in lower or "medical" in lower or "sick" in lower:
        return "auto_leave"
    if "sms" in lower or "offline" in lower or "160-character" in lower:
        return "offline_sms_reply"
    if "specializes in" in lower or "performance note" in lower:
        return "engineer_profile"
    return "sprint_event"


def _format_memory_record(raw_entry, idx: int, source: str = "hindsight_cloud") -> dict:
    """Normalizes Hindsight recall results into a consistent UI-ready schema."""
    if isinstance(raw_entry, str):
        return {
            "id": f"mem_{idx + 1}",
            "text": raw_entry,
            "type": _infer_memory_type(raw_entry),
            "relevance": 0.9,
            "source": source,
        }

    if isinstance(raw_entry, dict):
        text = (
            raw_entry.get("text")
            or raw_entry.get("content")
            or raw_entry.get("memory")
            or raw_entry.get("fact")
            or raw_entry.get("summary")
            or json.dumps(raw_entry)
        )
        meta = raw_entry.get("metadata") or {}
        score = raw_entry.get("score")
        if score is None:
            score = raw_entry.get("relevance")
        return {
            "id": str(raw_entry.get("id") or f"mem_{idx + 1}"),
            "text": str(text),
            "type": _infer_memory_type(str(text), raw_entry.get("type") or meta.get("type")),
            "relevance": round(float(score), 2) if isinstance(score, (int, float)) else 0.91,
            "source": source,
        }

    # Handle Pydantic/SDK RecallResult objects from hindsight_client
    text = (
        getattr(raw_entry, "text", None)
        or getattr(raw_entry, "content", None)
        or str(raw_entry)
    )
    meta = getattr(raw_entry, "metadata", None) or {}
    if not isinstance(meta, dict):
        meta = {}
    score = getattr(raw_entry, "score", None)
    if score is None:
        score = getattr(raw_entry, "relevance", None)
    mem_type = getattr(raw_entry, "type", None) or meta.get("type")
    return {
        "id": str(getattr(raw_entry, "id", None) or f"mem_{idx + 1}"),
        "text": str(text),
        "type": _infer_memory_type(str(text), mem_type),
        "relevance": round(float(score), 2) if isinstance(score, (int, float)) else 0.92,
        "source": source,
    }


def get_seed_memories(project_description: str = "") -> list[dict]:
    """Builds structured fallback memories from docs/sprint_history.json for offline resilience."""
    data = load_sprint_history()
    memories = []
    idx = 0
    for sprint in data.get("past_sprints", []):
        for event in sprint.get("events", []):
            text = f"[{sprint['sprint_id']} - {sprint['project']}] {event}"
            memories.append(_format_memory_record({"text": text}, idx, source="sprint_history_seed"))
            idx += 1

    for member in data.get("team", []):
        text = (
            f"Engineer {member['name']} ({member['role']}) specializes in "
            f"{', '.join(member['skills'])}. Performance note: {member['velocity']}."
        )
        memories.append(
            _format_memory_record(
                {"text": text, "type": "engineer_profile", "score": 0.89},
                idx,
                source="sprint_history_seed",
            )
        )
        idx += 1

    # Prioritize records relevant to project keywords while keeping full breadth
    keywords = {w.strip(".,").lower() for w in project_description.split() if len(w) > 3}
    if keywords:
        memories.sort(
            key=lambda m: sum(1 for kw in keywords if kw in m["text"].lower()),
            reverse=True,
        )
    return memories


def store_sprint_event(event_text: str, metadata: dict = None) -> dict:
    """Stores a sprint outcome, sick leave event, or offline SMS reply into Hindsight."""
    payload = event_text
    if metadata:
        payload = f"{event_text} | Metadata: {json.dumps(metadata)}"
    client = get_hindsight_client()
    client.retain(bank_id=BANK_ID, content=payload)
    return {"status": "stored", "bank_id": BANK_ID, "content": event_text}


def store_offline_event(event: dict) -> dict:
    """Adapter for Person 3's HINDSIGHT_ADAPTER hook (accepts a single event dict)."""
    engineer_id = event.get("engineer_id", "unknown")
    commitment = event.get("commitment", "")
    meeting_id = event.get("meeting_id")
    event_text = f"Offline SMS reply from {engineer_id}: {commitment}"
    return store_sprint_event(
        event_text,
        {
            "type": event.get("event_type", "offline_engineer_commitment"),
            "engineer_id": engineer_id,
            "meeting_id": meeting_id,
            "timestamp": event.get("timestamp"),
        },
    )


def recall_project_context(project_description: str) -> dict:
    """Recalls past bottlenecks, engineer strengths, and buffer advice for a new project."""
    if not _get_api_key():
        return {
            "project": project_description,
            "recalled_memories": get_seed_memories(project_description)[:8],
            "memory_source": "sprint_history_seed",
            "note": "HINDSIGHT_API_KEY is not configured; using seeded Sprint 1-4 memory bank.",
        }

    client = get_hindsight_client()
    response = client.recall(
        bank_id=BANK_ID,
        query=f"Past sprint bottlenecks, engineer strengths, leave patterns, and recommended buffers for: {project_description}",
    )
    raw_results = response.results if hasattr(response, "results") else response
    if isinstance(raw_results, list):
        formatted = [_format_memory_record(r, idx, source="hindsight_cloud") for idx, r in enumerate(raw_results)]
    elif raw_results:
        formatted = [_format_memory_record(raw_results, 0, source="hindsight_cloud")]
    else:
        formatted = []

    if not formatted:
        formatted = get_seed_memories(project_description)[:8]
        source = "sprint_history_seed"
    else:
        source = "hindsight_cloud"

    return {
        "project": project_description,
        "recalled_memories": formatted,
        "memory_source": source,
    }


def seed_initial_history(json_path: str = str(DEFAULT_HISTORY_PATH)):
    """One-time script to load past 4 sprints into Hindsight memory."""
    data = load_sprint_history(json_path)

    for member in data["team"]:
        text = (
            f"Engineer {member['name']} ({member['role']}) specializes in "
            f"{', '.join(member['skills'])}. Performance note: {member['velocity']}."
        )
        store_sprint_event(text, {"type": "engineer_profile", "id": member["id"]})

    for sprint in data["past_sprints"]:
        for event in sprint["events"]:
            store_sprint_event(
                f"[{sprint['sprint_id']} - {sprint['project']}] {event}",
                {"type": "sprint_event"},
            )

    print("Seeded all 6 engineers and 4 past sprints into Hindsight!")


if __name__ == "__main__":
    seed_initial_history()
    test_query = "Build a React and FastAPI real-time order dashboard with API integration."
    print("\nRecalling Hindsight Memory for Sprint 5...")
    result = recall_project_context(test_query)
    print(json.dumps(result, indent=2, default=str))
