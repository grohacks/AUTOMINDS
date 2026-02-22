import requests
import sys

BASE_URL = "http://localhost:8000"

def test_system():
    print("Starting System Verification...")
    
    # 1. Register
    print("\n1. Testing Registration...")
    email = "testnurse@example.com"
    password = "password123"
    try:
        res = requests.post(f"{BASE_URL}/auth/register", json={
            "email": email,
            "password": password,
            "role": "nurse"
        })
        if res.status_code == 201:
            print("   Registration Successful")
        elif res.status_code == 400 and "already registered" in res.text:
            print("   User already registered (OK)")
        else:
            print(f"   Registration Failed: {res.status_code} {res.text}")
            return
    except Exception as e:
        print(f"   Connection Failed: {e}")
        return

    # 2. Login
    print("\n2. Testing Login...")
    res = requests.post(f"{BASE_URL}/token", data={
        "username": email,
        "password": password
    })
    if res.status_code != 200:
        print(f"   Login Failed: {res.status_code} {res.text}")
        return
    token = res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("   Login Successful, Token received")

    # 3. Create Patient
    print("\n3. Testing Patient Creation...")
    patient_data = {
        "full_name": "John Doe",
        "date_of_birth": "1980-01-01",
        "gender": "Male"
    }
    res = requests.post(f"{BASE_URL}/patients", json=patient_data, headers=headers)
    if res.status_code != 200:
        print(f"   Patient Creation Failed: {res.status_code} {res.text}")
        return
    patient_id = res.json()["id"]
    print(f"   Patient Created: ID {patient_id}")

    # 4. Create Clinical Note (with AI)
    print("\n4. Testing Clinical Note & AI Analysis...")
    note_text = "Patient complains of severe chest pain radiating to left arm. Sweating and short of breath. History of hypertension."
    res = requests.post(f"{BASE_URL}/notes", json={
        "patient_id": patient_id,
        "note_text": note_text
    }, headers=headers)
    if res.status_code != 200:
        print(f"   Note Creation Failed: {res.status_code} {res.text}")
    else:
        note = res.json()
        print(f"   Note Created: ID {note['id']}")
        print(f"   AI Summary: {note.get('ai_summary')}")
        print(f"   AI Risk Level: {note.get('ai_risk_level')}")
        if note.get('ai_risk_level') == "HIGH":
             print("   Risk Detection: SUCCESS (High Risk Detected)")
        else:
             print(f"   Risk Detection: Result is {note.get('ai_risk_level')}")

    print("\nverification Complete!")

if __name__ == "__main__":
    test_system()
