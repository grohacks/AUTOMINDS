import requests
import sys

def test_register():
    url = "http://127.0.0.1:8000/auth/register"
    data = {
        "email": "new_test_user@example.com",
        "password": "password123",
        "role": "nurse"
    }
    try:
        response = requests.post(url, json=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
        if response.status_code == 201:
            print("Registration Successful")
        else:
            print("Registration Failed")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_register()
