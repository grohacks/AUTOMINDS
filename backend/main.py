from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import shutil
import os

from . import models, schemas, database, auth, ai_service, document_service, websocket_service, agent_service, reminder_service, admin, doctor

# Create tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="AI-Powered EHR System")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"], # Explicitly allow frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Authentication Endpoints
app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(doctor.router)

@app.on_event("startup")
async def startup_event():
    reminder_service.start_scheduler()

# Utility
def get_db():
    return database.get_db()

# Patient Management
@app.post("/patients", response_model=schemas.Patient)
def create_patient(patient: schemas.PatientCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_patient = models.Patient(**patient.dict(), created_by_user_id=current_user.id)
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient

@app.get("/patients", response_model=List[schemas.Patient])
def read_patients(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    patients = db.query(models.Patient).offset(skip).limit(limit).all()
    return patients

@app.get("/patients/{patient_id}", response_model=schemas.Patient)
def read_patient(patient_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if patient is None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient

# Clinical Notes & AI
import asyncio

@app.post("/notes", response_model=schemas.ClinicalNote)
async def create_note(note: schemas.ClinicalNoteCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # 1. Save initial note
    new_note = models.ClinicalNote(
        patient_id=note.patient_id,
        author_user_id=current_user.id,
        note_text=note.note_text
    )
    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    # 2. AI Processing (Run in threadpool to avoid blocking event loop)
    loop = asyncio.get_event_loop()
    ai_result = await loop.run_in_executor(None, ai_service.analyze_clinical_text, note.note_text)

    new_note.ai_summary = ai_result.get("summary")
    new_note.ai_risk_level = ai_result.get("risk_level")
    new_note.ai_recommendations = ai_result.get("recommendations")
    
    db.commit()
    db.refresh(new_note)

    # 3. Check for Alerts
    if new_note.ai_risk_level == "HIGH":
        alert_msg = f"HIGH RISK detected for patient ID {note.patient_id}. Review immediate recommendations."
        new_alert = models.Alert(
            patient_id=note.patient_id,
            alert_message=alert_msg,
            risk_level="HIGH"
        )
        db.add(new_alert)
        db.commit()
        
        # Broadcast alert
        await websocket_service.manager.broadcast({"type": "ALERT", "message": alert_msg, "patient_id": note.patient_id})

    return new_note

@app.get("/notes/{patient_id}", response_model=List[schemas.ClinicalNote])
def read_notes(patient_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.patient_id == patient_id).all()
    return notes

# Document Upload
@app.post("/upload", response_model=schemas.Document)
async def upload_document(
    patient_id: int, 
    file: UploadFile = File(...), 
    db: Session = Depends(database.get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    try:
        upload_dir = "uploads"
        os.makedirs(upload_dir, exist_ok=True)
        file_path = f"{upload_dir}/{file.filename}"
        
        # Save file (blocking I/O)
        loop = asyncio.get_event_loop()
        def save_file():
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
        await loop.run_in_executor(None, save_file)
        
        # Read file for processing
        def read_file():
            with open(file_path, "rb") as f:
                return f.read()
        file_bytes = await loop.run_in_executor(None, read_file)

        # Extract text (potentially slow/blocking)
        extracted_text = await loop.run_in_executor(None, document_service.extract_text_from_file, file_bytes, file.filename)

        # AI Summary (blocking)
        ai_result = await loop.run_in_executor(None, ai_service.analyze_clinical_text, extracted_text)

        # Save to DB
        new_doc = models.Document(
            patient_id=patient_id,
            filename=file.filename,
            document_type=file.filename.split('.')[-1].upper(),
            extracted_text=extracted_text,
            ai_summary=ai_result.get("summary"),
            ai_risk_level=ai_result.get("risk_level"),
            ai_recommendations=ai_result.get("recommendations"),
            visualization_data=ai_result.get("visualization_data"),
            uploaded_by_user_id=current_user.id
        )
        db.add(new_doc)
        db.commit()
        db.refresh(new_doc)

        return new_doc
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.get("/documents", response_model=List[schemas.Document])
def read_documents(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Document).offset(skip).limit(limit).all()

# Shift Report
@app.post("/shift-report/generate", response_model=schemas.ShiftReport)
async def generate_shift_report(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Get notes from the last 12 hours
    from datetime import datetime, timedelta
    twelve_hours_ago = datetime.utcnow() - timedelta(hours=12)
    
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.created_at >= twelve_hours_ago).all()
    
    if not notes:
        empty_report = models.ShiftReport(
            generated_by_user_id=current_user.id,
            report_summary="No clinical notes found for the last 12 hours."
        )
        db.add(empty_report)
        db.commit()
        db.refresh(empty_report)
        return empty_report

    notes_text = "\n".join([f"[{n.created_at}] {n.note_text} (Risk: {n.ai_risk_level})" for n in notes])
    
    # Run AI generation in threadpool
    loop = asyncio.get_event_loop()
    report_text = await loop.run_in_executor(None, ai_service.generate_shift_report, notes_text)
    
    report = models.ShiftReport(
        generated_by_user_id=current_user.id,
        report_summary=report_text
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report
@app.get("/shift-reports", response_model=List[schemas.ShiftReport])
def read_shift_reports(skip: int = 0, limit: int = 10, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.ShiftReport).order_by(models.ShiftReport.created_at.desc()).offset(skip).limit(limit).all()

# Alerts
@app.get("/alerts", response_model=List[schemas.Alert])
def read_alerts(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    alerts = db.query(models.Alert).filter(models.Alert.is_resolved == False).offset(skip).limit(limit).all()
    return alerts

# Patient Chat
@app.post("/chat", response_model=schemas.ChatResponse)
def chat_with_patient(request: schemas.ChatRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # 1. Fetch relevant context
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.patient_id == request.patient_id).all()
    documents = db.query(models.Document).filter(models.Document.patient_id == request.patient_id).all()
    
    if not notes and not documents:
        return schemas.ChatResponse(answer="I have no records for this patient to answer your question.")
        
    context_parts = []
    for note in notes:
        context_parts.append(f"[Note Date: {note.created_at}] {note.note_text}")
    
    for doc in documents:
        context_parts.append(f"[Document: {doc.filename}] {doc.extracted_text[:1000]}...") # Truncate large docs for now
        
    full_context = "\n\n".join(context_parts)
    
    # 2. Call AI
    answer = ai_service.chat_with_patient_data(request.question, full_context)
    
    return schemas.ChatResponse(answer=answer)

# Medications
@app.post("/medications", response_model=schemas.Medication)
def create_medication(medication: schemas.MedicationCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_med = models.Medication(**medication.dict())
    db.add(db_med)
    db.commit()
    db.refresh(db_med)
    return db_med

@app.get("/medications/{patient_id}", response_model=List[schemas.Medication])
def read_medications(patient_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Medication).filter(models.Medication.patient_id == patient_id).all()

@app.delete("/medications/{medication_id}")
def delete_medication(medication_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    med = db.query(models.Medication).filter(models.Medication.id == medication_id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medication not found")
    
    db.delete(med)
    db.commit()
    return {"message": "Medication deleted"}



# Vitals
@app.post("/vitals", response_model=schemas.VitalSign)
def log_vital(vital: schemas.VitalSignCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    try:
        db_vital = models.VitalSign(**vital.dict())
        db.add(db_vital)
        db.commit()
        db.refresh(db_vital)
        return db_vital
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/vitals/{patient_id}", response_model=List[schemas.VitalSign])
def read_vitals(patient_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.VitalSign).filter(models.VitalSign.patient_id == patient_id).order_by(models.VitalSign.recorded_at).all()

# Agent endpoint
@app.post("/agent/execute")
def execute_agent_command(request: schemas.ChatRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Use patient_id from request if available, matching the frontend logic
    context_patient_id = request.patient_id if request.patient_id else 1
    return agent_service.process_agent_request(request.question, db, current_user.id, context_patient_id)

# WebSockets
@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):
    await websocket_service.manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text() # Keep connection alive
    except WebSocketDisconnect:
        websocket_service.manager.disconnect(websocket)
    except Exception as e:
        pass
    finally:
        try:
            websocket_service.manager.disconnect(websocket)
        except:
            pass
# --- REMINDER & ALERT ENDPOINTS ---
@app.post("/api/reminders")
def create_reminder(payload: dict):
    # payload: { "task": "Check IV", "delay_minutes": 15 }
    task = payload.get("task")
    delay = int(payload.get("delay_minutes", 0))
    
    if not task or delay <= 0:
        raise HTTPException(status_code=400, detail="Invalid task or delay")
        
    return reminder_service.schedule_reminder(task, delay)

@app.post("/api/trigger-alarm")
def trigger_alarm(payload: dict):
    # payload: { "type": "EMERGENCY", "location": "Room 302" }
    alert_type = payload.get("type")
    location = payload.get("location")
    
    return reminder_service.send_instant_alert(alert_type, location)

@app.get("/api/scheduler/jobs")
def get_scheduled_jobs():
    return reminder_service.get_jobs()
