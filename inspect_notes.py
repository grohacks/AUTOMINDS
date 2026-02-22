
from backend.database import engine
from sqlalchemy import inspect

inspector = inspect(engine)

print("--- Clinical Notes Table ---")
for col in inspector.get_columns("clinical_notes"):
    print(f"{col['name']} - {col['type']}")
