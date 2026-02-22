
from backend.database import SessionLocal
from backend import models

def list_users():
    db = SessionLocal()
    try:
        users = db.query(models.User).all()
        for u in users:
            print(f"ID: {u.id}, Email: {u.email}, Role: {u.role}")
            
    finally:
        db.close()

if __name__ == "__main__":
    list_users()
