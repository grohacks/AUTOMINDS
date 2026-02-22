import requests
import mysql.connector
import sys

def check_status():
    print("Checking System Status...\n")
    
    # Check Backend
    try:
        res = requests.get("http://localhost:8000/docs", timeout=5)
        if res.status_code == 200:
            print("[OK] Backend is RUNNING (http://localhost:8000)")
        else:
            print(f"[WARN] Backend reachable but returned {res.status_code}")
    except Exception as e:
        print(f"[FAIL] Backend is NOT reachable: {e}")

    # Check Database
    try:
        mydb = mysql.connector.connect(
            host="localhost",
            user="root",
            password="root",
            database="ehr_system"
        )
        if mydb.is_connected():
            print("[OK] Database is RUNNING and Connected")
            cursor = mydb.cursor()
            cursor.execute("SELECT COUNT(*) FROM users")
            count = cursor.fetchone()[0]
            print(f"     - {count} users found in database")
            mydb.close()
    except Exception as e:
        print(f"[FAIL] Database Connection Failed: {e}")

if __name__ == "__main__":
    check_status()
