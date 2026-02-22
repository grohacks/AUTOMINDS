
from backend.database import SessionLocal
from backend import models

def fix_notes():
    db = SessionLocal()
    try:
        # We need to manually update the column definition in DB first if possible, 
        # but since we are using SQLite/MySQL via SQLAlchemy, the ALTER might be needed.
        # However, let's just try to update the values to be strings if they are weird.
        # Actually, if the column type is changed in code, we might need a migration.
        # For this quick fix, I will rely on the fact that ENUMs are stored as strings often.
        # But if the DB enforces ENUM, we need to ALTER TABLE.
        
        # Let's try raw SQL to change the column type to TEXT/VARCHAR just to be safe.
        # This is specific to the SQL dialect. Assuming SQLite or MySQL.
        # The user has MySQL likely (from previous context) or SQLite.
        # inspect_db showed ENUM. MySQL uses ENUM. SQLite checks constraint.
        
        from sqlalchemy import text
        
        # Attempt to change column type to VARCHAR
        try:
            db.execute(text("ALTER TABLE clinical_notes MODIFY COLUMN ai_risk_level VARCHAR(50)"))
            print("Altered column type to VARCHAR.")
        except Exception as e:
            print(f"Could not alter column (might be SQLite): {e}")

        db.commit()

    except Exception as e:
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    fix_notes()
