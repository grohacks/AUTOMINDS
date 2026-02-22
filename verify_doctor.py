
import requests
import sys

def test_prescription():
    # Login as doctor to get token (assuming standard dev login)
    try:
        # 1. Login
        login_payload = {"username": "doctor@example.com", "password": "password"}
        # Note: In our app, likely login endpoint is /auth/login and expects form data or json
        # Checking auth.py from memory/previous turns, it uses OAuth2PasswordArrow but our frontend sends JSON?
        # Let's check frontend AuthContext.jsx. It sends to /auth/login with email/password json?
        # Actually standard OAuth2 uses form data.
        # Let's try to just use a known token if possible, or register a new doctor.
        
        # Simpler: Just register a new doctor 'testdoc'
        reg_payload = {"email": "testdoc@example.com", "password": "password", "role": "doctor", "full_name": "Test Doc"}
        requests.post("http://localhost:8000/auth/register", json=reg_payload) # might fail if exists, that's fine
        
        # Login
        token_res = requests.post("http://localhost:8000/token", data={"username": "testdoc@example.com", "password": "password"})
        if token_res.status_code != 200:
            print(f"Login failed: {token_res.text}")
            return
            
        token = token_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # 2. Prescribe
        # We need a patient ID. Let's assume ID 1 exists (we ran seed script).
        payload = {
            "patient_id": 1,
            "medication_name": "Ibuprofen",
            "dosage": "200mg",
            "force_override": True # Force it to avoid AI blocking for test
        }
        
        res = requests.post("http://localhost:8000/doctor/prescribe", json=payload, headers=headers)
        
        if res.status_code == 200:
            print("SUCCESS: Prescription endpoint returned 200 OK.")
            print(res.json())
        else:
            print(f"FAILURE: Prescription endpoint returned {res.status_code}")
            print(res.text)

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_prescription()
