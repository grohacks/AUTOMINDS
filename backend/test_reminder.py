
import requests
import json

url = "http://localhost:8000/api/reminders"
payload = {"task": "Test Task", "delay_minutes": 1}

try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
