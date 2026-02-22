
from backend.database import SessionLocal
from backend import models
import traceback

def debug_notes():
    db = SessionLocal()
    try:
        print("--- Querying Clinical Notes ---")
        notes = db.query(models.ClinicalNote).all()
        print(f"Found {len(notes)} notes.")
        for n in notes:
            print(f"ID: {n.id}, PatientID: {n.patient_id}, Risk: {n.ai_risk_level}, Author: {n.author_user_id}, CreatedAt: {n.created_at}")
            
    except Exception:
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    debug_notes()
