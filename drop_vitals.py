
from backend.database import engine
from sqlalchemy import text

def drop_vitals():
    try:
        with engine.connect() as conn:
            conn.execute(text("DROP TABLE IF EXISTS vitals"))
            conn.commit()
            print("Dropped vitals table.")
    except Exception as e:
        print(f"Error dropping table: {e}")

if __name__ == "__main__":
    drop_vitals()
