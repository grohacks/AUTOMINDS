
from sqlalchemy import create_engine, inspect
from backend.database import SQLALCHEMY_DATABASE_URL

engine = create_engine(SQLALCHEMY_DATABASE_URL)
inspector = inspect(engine)

print("--- Patients Table ---")
for col in inspector.get_columns("patients"):
    print(f"{col['name']} - {col['type']}")

print("\n--- Medications Table ---")
for col in inspector.get_columns("medications"):
    print(f"{col['name']} - {col['type']}")
