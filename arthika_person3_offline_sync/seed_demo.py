import json
from pathlib import Path

DATA = Path(__file__).resolve().parent / "data"
DATA.mkdir(exist_ok=True)

for filename in ("outbox.json", "replies.json", "activity_feed.json"):
    (DATA / filename).write_text("[]\n", encoding="utf-8")

print("Demo data reset successfully. Offline outbox, replies and activity feed are empty.")
