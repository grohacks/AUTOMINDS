
import requests
import random
import time

BASE_URL = "http://127.0.0.1:8000"
LOGIN_URL = f"{BASE_URL}/token"

def test_vitals():
    # 1. Login
    login_data = {"username": "new_test_user@example.com", "password": "password123"}
    try:
        session = requests.Session()
        response = session.post(LOGIN_URL, data=login_data)
        if response.status_code != 200:
            print("Login failed")
            return
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        patient_id = 1
        
        # 2. Add Vitals
        print("Adding vitals...")
        types = ["Heart Rate", "BP Systolic", "BP Diastolic", "Temperature"]
        for t in types:
            val = random.randint(60, 100) if t == "Heart Rate" else random.randint(110, 130) if t == "BP Systolic" else random.randint(70, 85)
            if t == "Temperature": val = 36.5 + random.random()
            
            data = {"patient_id": patient_id, "vital_type": t, "value": val}
            res = session.post(f"{BASE_URL}/vitals", json=data, headers=headers)
            if res.status_code == 200:
                print(f"Logged {t}: {val}")
            else:
                print(f"Failed to log {t}: {res.text}")
                
        # 3. List Vitals
        print("Fetching vitals...")
        res = session.get(f"{BASE_URL}/vitals/{patient_id}", headers=headers)
        if res.status_code == 200:
            vitals = res.json()
            print(f"Found {len(vitals)} vital records.")
            print("Latest 3:", vitals[-3:])
        else:
            print("Failed to fetch vitals:", res.text)

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_vitals()
