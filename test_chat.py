import requests
import json

BASE_URL = "http://localhost:8000"

def login():
    # Login endpoint is usually at root /token for OAuth2Password
    response = requests.post(f"{BASE_URL}/token", data={"username": "new_test_user@example.com", "password": "password123"})
    if response.status_code == 200:
        return response.json()["access_token"]
    else:
        print(f"Login failed: {response.text}")
        return None

def test_chat(token):
    headers = {"Authorization": f"Bearer {token}"}
    
    # Use patient ID 1 or find one with notes
    patient_id = 1 
    
    question = "What are the patient's symptoms?"
    print(f"Asking: {question}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/chat",
            json={"patient_id": patient_id, "question": question},
            headers=headers
        )
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            print("Answer:", response.json()["answer"])
        else:
            print("Error:", response.text)
    except Exception as e:
        print(f"Request failed: {e}")

if __name__ == "__main__":
    token = login()
    if token:
        test_chat(token)
