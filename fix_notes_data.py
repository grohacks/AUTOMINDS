
from backend.database import SessionLocal
from backend import models

def fix_notes_author():
    db = SessionLocal()
    try:
        notes = db.query(models.ClinicalNote).all()
        fixed_count = 0
        for n in notes:
            if not n.author_user_id:
                print(f"Fixing author_user_id for note {n.id}")
                n.author_user_id = 2 # Use existing user ID 2 (Nurse)
                fixed_count += 1
                
        if fixed_count > 0:
            db.commit()
            print(f"Successfully fixed {fixed_count} clinical notes.")
        else:
            print("No notes needed fixing.")
            
    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    fix_notes_author()
