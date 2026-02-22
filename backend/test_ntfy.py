
import requests

topic = "learnathon_alert_system"
url = f"https://ntfy.sh/{topic}"

print(f"Sending test alert to {url}...")

try:
    response = requests.post(
        url,
        data="🚨 This is a TEST alert from the Python Backend! 🚨",
        headers={
            "Title": "Test Alert",
            "Priority": "5",
            "Tags": "warning"
        }
    )
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
    print("If you see 200 OK, check your phone now!")
except Exception as e:
    print(f"FAILED to send: {e}")
