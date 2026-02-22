
import requests

BASE_URL = "http://localhost:8000"
LOGIN_URL = f"{BASE_URL}/token"
REPORT_URL = f"{BASE_URL}/shift-report/generate"

def test_shift_report():
    # 1. Login
    login_data = {
        "username": "new_test_user@example.com", 
        "password": "password123"
    }
    try:
        response = requests.post(LOGIN_URL, data=login_data)
        if response.status_code != 200:
            print(f"Login failed: {response.text}")
            return
            
        token = response.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        print("Login successful.")
        
        # 2. Generate Report
        print("Requesting shift report...")
        report_res = requests.post(REPORT_URL, headers=headers)
        
        if report_res.status_code == 200:
            print("Shift Report Generated Successfully!")
            print(report_res.json())
        else:
            print(f"Failed to generate report: {report_res.status_code}")
            print(report_res.text)
            
    except Exception as e:
        print(f"An error occurred: {e}")

if __name__ == "__main__":
    test_shift_report()
