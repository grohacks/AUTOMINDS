
import logging
# Mock database/models to update context
from backend import reminder_service

print("Attempting to force send an alert...")
try:
    reminder_service._send_ntfy_alert("🚨 FORCE TEST - If you see this, code works!", priority=5, tags="warning")
    print("Function executed without error.")
except Exception as e:
    print(f"CRITICAL FAILURE: {e}")
