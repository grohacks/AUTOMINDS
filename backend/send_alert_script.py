
import requests
import sys

# Usage: python send_alert_script.py "Message" "Priority" "Tags"

if len(sys.argv) < 2:
    print("Usage: python send_alert_script.py <message> [priority] [tags]")
    sys.exit(1)

message = sys.argv[1]
priority = sys.argv[2] if len(sys.argv) > 2 else "3"
tags = sys.argv[3] if len(sys.argv) > 3 else ""

topic = "learnathon_alert_system"
url = f"https://ntfy.sh/{topic}"

try:
    requests.post(
        url,
        data=message.encode('utf-8'),
        headers={
            "Title": "Nurse Audit Alert",
            "Priority": str(priority),
            "Tags": tags
        },
        timeout=10
    )
    print("Alert sent successfully.")
except Exception as e:
    print(f"Error sending alert: {e}")
