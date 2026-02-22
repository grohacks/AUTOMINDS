import requests

# We need to simulate the exact request that fails.
# The user upload likely sends a file.
# If they send a .txt file, it uses basic read (should allow).
# If they send .pdf, it uses pdfplumber.
# If they send .png, it uses pytesseract.

# Let's try uploading a dummy text file first to see if THAT works.
# If text works but PDF/Image fails, then it's a missing dependency.

url = "http://localhost:8000/upload?patient_id=2"

# Login first
login_url = "http://localhost:8000/token"
login_data = {"username": "test_debug@example.com", "password": "password123"}
sess = requests.Session()
resp = sess.post(login_url, data=login_data)
token = resp.json().get("access_token")
headers = {"Authorization": f"Bearer {token}"}

# Test 1: Text File (Should pass if logic is sound)
print("--- TEST 1: Text File ---")
files_txt = {'file': ('test.txt', 'This is a test medical note.', 'text/plain')}
try:
    r = sess.post(url, files=files_txt, headers=headers)
    print(f"Status: {r.status_code}")
    print(f"Response: {r.text}")
except Exception as e:
    print(f"Error: {e}")

# Test 2: Dummy PDF (Might fail if pdfplumber issues)
print("\n--- TEST 2: PDF File ---")
# Create a dummy PDF bytes
try:
    files_pdf = {'file': ('test.pdf', b'%PDF-1.4 empty pdf', 'application/pdf')}
    r = sess.post(url, files=files_pdf, headers=headers)
    print(f"Status: {r.status_code}")
    print(f"Response: {r.text}")
except Exception as e:
    print(f"Error: {e}")
