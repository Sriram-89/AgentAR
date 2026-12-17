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


def get_hindsight_client() -> Hindsight:
    api_key = _get_api_key()
    if not api_key:
        raise RuntimeError("HINDSIGHT_API_KEY environment variable is not set.")
    return Hindsight(
        base_url="https://api.hindsight.vectorize.io",
        api_key=api_key,
    )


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
            "recalled_memories": [],
            "note": "HINDSIGHT_API_KEY is not configured; returning empty memory list.",
        }

    client = get_hindsight_client()
    response = client.recall(
        bank_id=BANK_ID,
        query=f"Past sprint bottlenecks, engineer strengths, leave patterns, and recommended buffers for: {project_description}",
    )
    return {
        "project": project_description,
        "recalled_memories": response.results if hasattr(response, "results") else str(response),
    }


def seed_initial_history(json_path: str = str(DEFAULT_HISTORY_PATH)):
    """One-time script to load past 4 sprints into Hindsight memory."""
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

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
    # 1. Run this once to seed data:
    seed_initial_history()

    # 2. Test recall (Sprint 5 planning):
    test_query = "Build a React and FastAPI real-time order dashboard with API integration."
    print("\nRecalling Hindsight Memory for Sprint 5...")
    result = recall_project_context(test_query)
    print(json.dumps(result, indent=2, default=str))
