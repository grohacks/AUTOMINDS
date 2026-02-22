
import requests

def test_notes():
    # 1. Login
    try:
        resp = requests.post("http://localhost:8000/token", data={"username": "test@example.com", "password": "password"})
        if resp.status_code != 200:
            print("Login failed")
            return

        token = resp.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Get Notes for Patient 1
        print("Fetching notes for Patient 1...")
        resp = requests.get("http://localhost:8000/notes/1", headers=headers)
        print(f"Status: {resp.status_code}")
        if resp.status_code != 200:
            print(f"Response: {resp.text}")
        else:
            data = resp.json()
            print(f"Successfully fetched {len(data)} notes.")
            if len(data) > 0:
                print(f"Sample Note: {data[0]}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_notes()
