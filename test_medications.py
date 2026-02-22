
import requests

BASE_URL = "http://localhost:8000"
LOGIN_URL = f"{BASE_URL}/token"

def test_medications():
    # 1. Login
    login_data = {
        "username": "new_test_user@example.com", 
        "password": "password123"
    }
    try:
        session = requests.Session()
        response = session.post(LOGIN_URL, data=login_data)
        if response.status_code != 200:
            print(f"Login failed: {response.text}")
            return
            
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        print("Login successful.")
        
        # 2. Get a patient (assuming ID 1 exists)
        patient_id = 1
        
        # 3. Create Medication
        med_data = {
            "name": "Test Med",
            "dosage": "50mg",
            "frequency": "BID",
            "start_date": "2023-01-01",
            "patient_id": patient_id
        }
        print("Creating medication...")
        res = session.post(f"{BASE_URL}/medications", json=med_data, headers=headers)
        if res.status_code == 200:
            print("Medication created:", res.json())
            med_id = res.json()["id"]
        else:
            print("Failed to create medication:", res.text)
            return

        # 4. List Medications
        print("Listing medications...")
        res = session.get(f"{BASE_URL}/medications/{patient_id}", headers=headers)
        if res.status_code == 200:
            meds = res.json()
            print(f"Found {len(meds)} medications.")
            found = False
            for m in meds:
                if m["id"] == med_id:
                    found = True
                    break
            if found:
                print("New medication found in list.")
            else:
                print("Error: New medication not found in list.")
        else:
            print("Failed to list medications:", res.text)

        # 5. Delete Medication
        print(f"Deleting medication {med_id}...")
        res = session.delete(f"{BASE_URL}/medications/{med_id}", headers=headers)
        if res.status_code == 200:
            print("Medication deleted.")
        else:
            print("Failed to delete medication:", res.text)

        # 6. Verify Deletion
        res = session.get(f"{BASE_URL}/medications/{patient_id}", headers=headers)
        meds = res.json()
        found = False
        for m in meds:
            if m["id"] == med_id:
                found = True
        if not found:
            print("Verification successful: Medication no longer in list.")
        else:
            print("Error: Medication still exists.")

    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_medications()
