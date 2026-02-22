from backend.database import SessionLocal
from backend import models

def create_alert():
    db = SessionLocal()
    # Ensure patient 1 exists or get first patient
    patient = db.query(models.Patient).first()
    if not patient:
        print("No patients found. Creating one.")
        user = db.query(models.User).first()
        patient = models.Patient(full_name="Test Patient", created_by_user_id=user.id)
        db.add(patient)
        db.commit()
        db.refresh(patient)
    
    alert = models.Alert(
        patient_id=patient.id,
        alert_message="Patient showing severe symptoms. Immediate attention required.",
        risk_level=models.RiskLevel.HIGH,
        is_resolved=False
    )
    db.add(alert)
    db.commit()
    print(f"Created Alert ID: {alert.id} for Patient: {patient.full_name}")

if __name__ == "__main__":
    create_alert()
