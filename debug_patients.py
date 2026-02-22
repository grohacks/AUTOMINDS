
from backend.database import SessionLocal
from backend import models
import traceback

def test_query():
    db = SessionLocal()
    try:
        print("Attempting to query all patients...")
        patients = db.query(models.Patient).all()
        print(f"Successfully fetched {len(patients)} patients.")
        for p in patients:
            print(f"ID: {p.id}, Name: {p.full_name}, CreatedBy: {p.created_by_user_id}, CreatedAt: {p.created_at}")
    except Exception:
        print("FATAL ERROR during query:")
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    test_query()
