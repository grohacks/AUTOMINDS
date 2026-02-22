import requests
import sys

def test_upload():
    # Login first to get token
    login_url = "http://localhost:8000/token"
    # Use the user we just registered or a known test user
    login_data = {"username": "new_test_user@example.com", "password": "password123"}
    
    try:
        login_res = requests.post(login_url, data=login_data)
        if login_res.status_code != 200:
            print(f"Login failed: {login_res.text}")
            return
            
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Upload
        upload_url = "http://localhost:8000/upload"
        
        # Create a dummy PDF or text file
        files = {
            'file': ('test_doc.txt', 'This is a test clinical document with high risk factors.', 'text/plain')
        }
        params = {'patient_id': 1} # Assuming patient ID 1 exists, if not we might need to create one
        
        response = requests.post(upload_url, headers=headers, files=files, params=params)
        print(f"Upload Status: {response.status_code}")
        print(f"Upload Response: {response.text}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_upload()
