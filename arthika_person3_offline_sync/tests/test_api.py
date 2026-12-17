from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_home():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "running"

def test_summary_queues_message():
    response = client.post(
        "/api/offline/summarize-meeting",
        json={"notes": "Decision: finish API schema by 5 PM."}
    )
    assert response.status_code == 200
    assert response.json()["character_count"] <= 160
    assert response.json()["status"] == "queued"

def test_reply():
    response = client.post(
        "/api/offline/reply",
        json={"engineer_id": "test-user", "message": "I will finish the API by 5 PM."}
    )
    assert response.status_code == 200
    assert response.json()["reply"]["engineer_id"] == "test-user"
