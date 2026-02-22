
from backend.database import SessionLocal
from backend import models
from datetime import datetime

def fix_dates():
    db = SessionLocal()
    try:
        patients = db.query(models.Patient).all()
        fixed_count = 0
        for p in patients:
            if not p.created_at:
                print(f"Fixing created_at for patient {p.id} ({p.full_name})")
                p.created_at = datetime.utcnow()
                fixed_count += 1
            
            # Also fix created_by_user_id if missing
            if not p.created_by_user_id:
                 print(f"Fixing created_by_user_id for patient {p.id}")
                 p.created_by_user_id = 2 # Use existing user ID 2
                 fixed_count += 1

        if fixed_count > 0:
            db.commit()
            print(f"Successfully fixed {fixed_count} patient records.")
        else:
            print("No patients needed fixing.")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    fix_dates()
