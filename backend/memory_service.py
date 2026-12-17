import json
import os
from hindsight_client import Hindsight

# Replace with your Hindsight Cloud API key or set HINDSIGHT_API_KEY env variable
HINDSIGHT_API_KEY = os.getenv("HINDSIGHT_API_KEY", "YOUR_HINDSIGHT_API_KEY_HERE")
BANK_ID = "arthika-ai-sprint-bank"

client = Hindsight(
    base_url="https://api.hindsight.vectorize.io",
    api_key=HINDSIGHT_API_KEY,
)


def store_sprint_event(event_text: str, metadata: dict = None) -> dict:
    """Stores a sprint outcome, sick leave event, or offline SMS reply into Hindsight."""
    payload = event_text
    if metadata:
        payload = f"{event_text} | Metadata: {json.dumps(metadata)}"
    client.retain(bank_id=BANK_ID, content=payload)
    return {"status": "stored", "bank_id": BANK_ID, "content": event_text}


def recall_project_context(project_description: str) -> dict:
    """Recalls past bottlenecks, engineer strengths, and buffer advice for a new project."""
    response = client.recall(
        bank_id=BANK_ID,
        query=f"Past sprint bottlenecks, engineer strengths, leave patterns, and recommended buffers for: {project_description}"
    )
    return {
        "project": project_description,
        "recalled_memories": response.results if hasattr(response, "results") else str(response)
    }


def seed_initial_history(json_path: str = "../docs/sprint_history.json"):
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
            store_sprint_event(f"[{sprint['sprint_id']} - {sprint['project']}] {event}", {"type": "sprint_event"})

    print("✅ Seeded all 6 engineers and 4 past sprints into Hindsight!")


if __name__ == "__main__":
    # 1. Run this once to seed data:
    seed_initial_history()

    # 2. Test recall (Sprint 5 planning):
    test_query = "Build a React and FastAPI real-time order dashboard with API integration."
    print("\n🧠 Recalling Hindsight Memory for Sprint 5...")
    result = recall_project_context(test_query)
    print(json.dumps(result, indent=2, default=str))