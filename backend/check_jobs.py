
import requests
import json

url = "http://localhost:8000/api/scheduler/jobs"

try:
    response = requests.get(url)
    print(f"Status Code: {response.status_code}")
    print(f"Jobs: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"Error: {e}")
