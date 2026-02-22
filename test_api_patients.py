
import requests

def test_api():
    # 1. Login
    print("Logging in...")
    try:
        resp = requests.post("http://localhost:8000/token", data={"username": "test@example.com", "password": "password"})
        if resp.status_code != 200:
            # Try registering if login fails
            print("Login failed, trying to register...")
            requests.post("http://localhost:8000/auth/register", json={"email": "test@example.com", "password": "password", "full_name": "Test User", "role": "nurse"})
            resp = requests.post("http://localhost:8000/token", data={"username": "test@example.com", "password": "password"})
        
        if resp.status_code != 200:
            print("Failed to login/register:", resp.text)
            return

        token = resp.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Get Patients
        print("Fetching patients...")
        resp = requests.get("http://localhost:8000/patients", headers=headers)
        print(f"Status: {resp.status_code}")
        print(f"Response: {resp.text}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()
