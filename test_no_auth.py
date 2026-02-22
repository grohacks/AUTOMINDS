import requests

url = "http://localhost:8000/upload?patient_id=2"
files = {'file': ('test.txt', 'test content', 'text/plain')}

try:
    print("Attempting Upload WITHOUT Auth...")
    response = requests.post(url, files=files)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
