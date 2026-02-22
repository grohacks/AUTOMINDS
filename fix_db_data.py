
from sqlalchemy.orm import Session
from backend.database import SessionLocal, engine
from backend import models
import random

def seed_data():
    db = SessionLocal()
    try:
        # 1. Update existing patients with missing data
        patients = db.query(models.Patient).all()
        for p in patients:
            if not p.full_name or p.full_name == "undefined":
                p.full_name = f"Patient {p.id}"
            if not p.date_of_birth:
                p.date_of_birth = "1980-01-01"
            if not p.gender:
                p.gender = random.choice(["Male", "Female"])
        
        db.commit()
        print(f"Updated {len(patients)} patients.")

        # 2. Add a sample patient if none exist
        if not patients:
            new_p = models.Patient(
                full_name="John Doe",
                date_of_birth="1985-05-20",
                gender="Male",
                created_by_user_id=1 
            )
            db.add(new_p)
            db.commit()
            print("Added sample patient.")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
