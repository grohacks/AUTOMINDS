
from backend.database import engine
from sqlalchemy import text

def check_vitals_schema():
    try:
        with engine.connect() as conn:
            result = conn.execute(text("DESCRIBE vitals"))
            print("Table 'vitals' schema:")
            for row in result:
                print(row)
    except Exception as e:
        print(f"Error checking schema: {e}")

if __name__ == "__main__":
    check_vitals_schema()
