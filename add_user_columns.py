
from sqlalchemy import create_engine, text
from backend.database import SQLALCHEMY_DATABASE_URL

def migrate():
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
    with engine.connect() as connection:
        # Check if columns exist to avoid errors
        try:
            print("Checking/Adding 'full_name' column...")
            connection.execute(text("ALTER TABLE users ADD COLUMN full_name VARCHAR(255) NULL;"))
            print("Added 'full_name'.")
        except Exception as e:
            print(f"Skipping 'full_name' (might exist): {e}")

        try:
            print("Checking/Adding 'profile_picture_url' column...")
            connection.execute(text("ALTER TABLE users ADD COLUMN profile_picture_url TEXT NULL;"))
            print("Added 'profile_picture_url'.")
        except Exception as e:
            print(f"Skipping 'profile_picture_url' (might exist): {e}")

if __name__ == "__main__":
    migrate()
