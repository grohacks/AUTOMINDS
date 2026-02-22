
from backend.database import engine
from sqlalchemy import text

def drop_documents_table():
    try:
        with engine.connect() as conn:
            conn.execute(text("DROP TABLE IF EXISTS documents"))
            print("Dropped 'documents' table.")
    except Exception as e:
        print(f"Error dropping table: {e}")

if __name__ == "__main__":
    drop_documents_table()
