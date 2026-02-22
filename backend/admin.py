
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from . import models, schemas, database, auth

router = APIRouter(
    prefix="/admin",
    tags=["Admin"]
)

# Dependency to checking if user is admin
def get_current_admin(current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role != models.UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized. Admin access required."
        )
    return current_user

@router.get("/users", response_model=List[schemas.User])
def get_all_users(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin)):
    users = db.query(models.User).all()
    return users

@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent deleting yourself
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")
        
    db.delete(user)
    db.commit()
    return None

@router.get("/stats")
def get_system_stats(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_admin)):
    total_users = db.query(models.User).count()
    total_patients = db.query(models.Patient).count()
    total_documents = db.query(models.Document).count()
    active_alerts = db.query(models.Alert).filter(models.Alert.is_resolved == False).count()
    
    return {
        "total_users": total_users,
        "total_patients": total_patients,
        "total_documents": total_documents,
        "active_alerts": active_alerts
    }
