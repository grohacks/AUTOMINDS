
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from . import models, schemas, database, auth, ai_service

router = APIRouter(
    prefix="/doctor",
    tags=["Doctor"]
)

# Dependency to ensure user is a doctor (or admin)
def get_current_doctor(current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role not in [models.UserRole.DOCTOR, models.UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized. Doctor access required."
        )
    return current_user

# Schemas for AI Diagnosis
class DiagnosisRequest(BaseModel):
    symptoms: str
    patient_id: Optional[int] = None

class DiagnosisResponse(BaseModel):
    diagnoses: List[dict]
    red_flags: List[str]

class PrescriptionRequest(BaseModel):
    patient_id: int
    medication_name: str
    dosage: str
    force_override: bool = False

@router.get("/patients", response_model=List[schemas.Patient])
def get_my_patients(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_doctor)):
    # For MVP, returning all patients. In a real app, filtering by assigned doctor would happen here.
    # e.g., db.query(models.Patient).filter(models.Patient.assigned_doctor_id == current_user.id).all()
    patients = db.query(models.Patient).all()
    return patients

@router.post("/diagnose", response_model=DiagnosisResponse)
def ai_differential_diagnosis(request: DiagnosisRequest, current_user: models.User = Depends(get_current_doctor)):
    ai_result = ai_service.generate_differential_diagnosis(request.symptoms)
    return ai_result

@router.post("/prescribe")
def prescribe_medication(request: PrescriptionRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_doctor)):
    # 1. Fetch Patient Context
    patient = db.query(models.Patient).filter(models.Patient.id == request.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    current_meds = db.query(models.Medication).filter(models.Medication.patient_id == request.patient_id, models.Medication.is_active == True).all()
    current_meds_str = ", ".join([m.name for m in current_meds]) if current_meds else "None"
    allergies_str = patient.allergies if patient.allergies else "None"
    
    # 2. AI Safety Check (unless overridden)
    safety_result = {"status": "SAFE"}
    if not request.force_override:
        safety_result = ai_service.check_drug_interactions(request.medication_name, current_meds_str, allergies_str)
        
        if safety_result.get("status") in ["DANGER", "WARNING"]:
            # Check if this exact med is already active (duplicate)
            if any(m.name.lower() == request.medication_name.lower() for m in current_meds):
                 return {
                    "status": "BLOCK",
                    "message": "Patient is already on this medication.",
                    "safety_check": safety_result
                }
            
            # Return warning to frontend to ask for confirmation
            return {
                "status": "review_required",
                "message": "Safety interactions detected.",
                "safety_check": safety_result
            }
    
    # 3. Create Prescription
    new_med = models.Medication(
        patient_id=request.patient_id,
        name=request.medication_name,
        dosage=request.dosage,
        frequency="Daily", # Default for MVP
        is_active=True
    )
    db.add(new_med)
    db.commit()
    return {"status": "success", "message": "Prescription added successfully.", "safety_check": safety_result}
