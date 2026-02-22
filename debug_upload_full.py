import requests

url = "http://localhost:8000/upload?patient_id=2"
files = {'file': ('test.txt', 'This is a test medical document content with HIGH risk factors like chest pain.', 'text/plain')}
# We need a token? The upload endpoint depends on current_user.
# Let's see if we can get a token first, or if we need to mock it.
# The endpoint: async def upload_document(..., current_user: models.User = Depends(auth.get_current_user))
# So we need a token.

# Login to get token
login_url = "http://localhost:8000/token"
login_data = {"username": "test_debug@example.com", "password": "password123"} 
# Assuming this user exists from previous debug setup. If not, we might fail login. 
# But we saw id:3 created in previous debug.

try:
    # 1. Login
    sess = requests.Session()
    login_resp = sess.post(login_url, data=login_data)
    if login_resp.status_code != 200:
        print(f"Login Failed: {login_resp.status_code} {login_resp.text}")
        # Try creating the user first?
        reg_url = "http://localhost:8000/auth/register"
        reg_data = {"email": "test_debug@example.com", "password": "password123", "role": "nurse"}
        requests.post(reg_url, json=reg_data)
        login_resp = sess.post(login_url, data=login_data)

    token = login_resp.json().get("access_token")
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Upload
    print("Attempting Upload...")
    upload_resp = sess.post(url, files=files, headers=headers)
    print(f"Upload Status: {upload_resp.status_code}")
    print(f"Upload Response: {upload_resp.text}")

except Exception as e:
    print(f"Exception: {e}")
