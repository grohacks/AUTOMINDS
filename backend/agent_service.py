
import json
import requests
import datetime
from sqlalchemy.orm import Session
from . import models, schemas, ai_service

# OLLAMA CONFIG
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama3.2" 

# TOOL DEFINITIONS (For the System Prompt)
TOOLS_PROMPT = """
You are a Clinical AI Agent. Your job is to extract actions from the user's request and return a JSON object.
DO NOT output any conversational text. OUTPUT ONLY JSON.

Available Tools:
1. create_note(patient_id, note_text)
2. order_medication(patient_id, medication_name, dosage, frequency)
3. log_vitals(patient_id, vital_type, value, unit)
4. generate_handoff()
5. get_pending_tasks(patient_id)
6. check_safety_gaps(patient_id)
7. generate_sbar(patient_id)

Example Input: "Order 500mg Amoxicillin for patient 1, three times a day."
Example Output:
{
    "action": "order_medication",
    "params": {
        "patient_id": 1,
        "medication_name": "Amoxicillin",
        "dosage": "500mg",
        "frequency": "three times a day"
    }
}

Example Input: "Are there any safety issues?"
Example Output:
{
    "action": "check_safety_gaps",
    "params": {
        "patient_id": 1
    }
}

Example Input: "What do I need to do for patient 1?"
Example Output:
{
    "action": "get_pending_tasks",
    "params": {
        "patient_id": 1
    }
}

If you cannot determine an action, return: {"action": "none", "params": {}}
"""

def process_agent_request(user_query: str, db: Session, user_id: int, context_patient_id: int = 1):
    # 1. Intent Recognition via LLM
    try:
        # Add context info to prompt
        prompt = f"{TOOLS_PROMPT}\n\nContext: Current Patient ID is {context_patient_id}.\nUser Request: {user_query}\nJSON Output:"
        
        payload = {
            "model": MODEL_NAME,
            "prompt": prompt,
            "stream": False,
            "format": "json"
        }
        
        print(f"Agent Querying Ollama: {user_query}")
        response = requests.post(OLLAMA_URL, json=payload)
        response_json = response.json()
        ai_text = response_json.get("response", "{}")
        
        print(f"Agent Response: {ai_text}")
        
        command = json.loads(ai_text)
        action = command.get("action")
        params = command.get("params", {})
        
        # Inject Context ID if not explicitly mentioned by AI
        if "patient_id" not in params or params["patient_id"] is None:
            params["patient_id"] = context_patient_id
        
        if action == "create_note":
            return _execute_create_note(db, user_id, params)
        elif action == "order_medication":
            return _execute_order_medication(db, params)
        elif action == "log_vitals":
            return _execute_log_vitals(db, params)
        elif action == "generate_handoff":
             return _execute_generate_handoff(db, user_id)
        elif action == "get_pending_tasks":
             return _execute_get_pending_tasks(db, params)
        elif action == "check_safety_gaps":
             return _execute_check_safety_gaps(db, params)
        elif action == "generate_sbar":
             return _execute_generate_sbar(db, params)
        else:
            return {"status": "error", "message": "I didn't understand the command."}
            
    except Exception as e:
        print(f"Agent Error: {e}")
        return {"status": "error", "message": str(e)}

# EXECUTORS
def _execute_create_note(db: Session, user_id: int, params: dict):
    # Prioritize param patient_id if AI extracted it (e.g. "for patient 2"), else use context ID
    patient_id = params.get("patient_id") 
    note_text = params.get("note_text")
    
    new_note = models.ClinicalNote(
        patient_id=patient_id,
        author_user_id=user_id,
        note_text=note_text,
        ai_risk_level="LOW" # Simplified for agent
    )
    db.add(new_note)
    db.commit()
    return {"status": "success", "message": f"Note added to Patient {patient_id}: {note_text}"}

def _execute_order_medication(db: Session, params: dict):
    patient_id = params.get("patient_id")
    
    new_med = models.Medication(
        patient_id=patient_id,
        name=params.get("medication_name"),
        dosage=params.get("dosage"),
        frequency=params.get("frequency", "daily"), # Default
        start_date=datetime.date.today(),
        status="Active"
    )
    db.add(new_med)
    db.commit()
    return {"status": "success", "message": f"Ordered {new_med.name} {new_med.dosage} for Patient {patient_id}"}

def _execute_log_vitals(db: Session, params: dict):
    patient_id = params.get("patient_id")
    
    new_vital = models.VitalSign(
        patient_id=patient_id,
        vital_type=params.get("vital_type"),
        value=str(params.get("value")),
        unit=params.get("unit", ""),
        recorded_at=datetime.datetime.now()
    )
    db.add(new_vital)
    db.commit()
    return {"status": "success", "message": f"Logged {new_vital.vital_type}: {new_vital.value} for Patient {patient_id}"}

def _execute_generate_handoff(db: Session, user_id: int):
    # 1. Fetch notes from last 12 hours
    twelve_hours_ago = datetime.datetime.utcnow() - datetime.timedelta(hours=12)
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.created_at >= twelve_hours_ago).all()
    
    if not notes:
        return {"status": "info", "message": "No clinical notes found in the last 12 hours to generate a report."}

    # 2. Format notes for AI
    notes_text = "\n".join([f"[{n.created_at.strftime('%H:%M')}] Patient {n.patient_id}: {n.note_text} (Risk: {n.ai_risk_level})" for n in notes])
    
    # 3. Call AI Service
    try:
        report_text = ai_service.generate_shift_report(notes_text)
        
        # 4. Save to DB
        report = models.ShiftReport(
            generated_by_user_id=user_id,
            report_summary=report_text
        )
        db.add(report)
        db.commit()
        
        return {"status": "success", "message": "Shift Report generated! You can view it in the 'Reports' section."}
    except Exception as e:
        return {"status": "error", "message": f"Failed to generate report: {str(e)}"}

def _execute_get_pending_tasks(db: Session, params: dict):
    patient_id = params.get("patient_id")
    
    # Fetch recent notes for context (last 24h)
    twenty_four_hours_ago = datetime.datetime.utcnow() - datetime.timedelta(hours=24)
    query = db.query(models.ClinicalNote).filter(models.ClinicalNote.created_at >= twenty_four_hours_ago)
    
    if patient_id:
        query = query.filter(models.ClinicalNote.patient_id == patient_id)
        
    notes = query.all()
    
    if not notes:
        return {"status": "info", "message": "No recent notes found to analyze for tasks."}
        
    notes_text = "\n".join([f"[{n.created_at.strftime('%H:%M')}] {n.note_text}" for n in notes])
    
    try:
        tasks_text = ai_service.extract_tasks_from_notes(notes_text)
        return {"status": "success", "message": f"Pending Tasks:\n{tasks_text}"}
    except Exception as e:
        return {"status": "error", "message": f"Failed to extract tasks: {str(e)}"}

def _execute_check_safety_gaps(db: Session, params: dict):
    patient_id = params.get("patient_id")
    
    # Fetch Data Snapshot
    # 1. Latest Vitals
    vitals = db.query(models.VitalSign).filter(models.VitalSign.patient_id == patient_id).order_by(models.VitalSign.recorded_at.desc()).limit(5).all()
    # 2. Active Meds
    meds = db.query(models.Medication).filter(models.Medication.patient_id == patient_id, models.Medication.is_active == True).all()
    # 3. Recent Notes
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.patient_id == patient_id).order_by(models.ClinicalNote.created_at.desc()).limit(3).all()
    
    if not vitals and not meds and not notes:
         return {"status": "info", "message": "Insufficient data to perform safety check."}

    # Construct Context
    context = []
    if vitals:
        context.append("Recent Vitals: " + ", ".join([f"{v.vital_type}: {v.value}" for v in vitals]))
    if meds:
        context.append("Active Meds: " + ", ".join([f"{m.name} ({m.dosage})" for m in meds]))
    if notes:
        context.append("Recent Notes: " + " | ".join([n.note_text for n in notes]))
        
    context_text = "\n".join(context)
    
    try:
        analysis = ai_service.analyze_safety_gaps(context_text)
        return {"status": "success", "message": f"Safety Analysis:\n{analysis}"}
    except Exception as e:
        return {"status": "error", "message": f"Failed to check safety: {str(e)}"}

def _execute_generate_sbar(db: Session, params: dict):
    patient_id = params.get("patient_id")
    
    # Reuse Logic: Fetch Data Snapshot for Context
    vitals = db.query(models.VitalSign).filter(models.VitalSign.patient_id == patient_id).order_by(models.VitalSign.recorded_at.desc()).limit(3).all()
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.patient_id == patient_id).order_by(models.ClinicalNote.created_at.desc()).limit(3).all()
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    
    # Construct Context
    context = []
    if patient:
        context.append(f"Patient Name: {patient.full_name}, DOB: {patient.date_of_birth}")
    if vitals:
        context.append("Recent Vitals: " + ", ".join([f"{v.vital_type}: {v.value}" for v in vitals]))
    if notes:
        context.append("Recent Notes: " + " | ".join([n.note_text for n in notes]))
        
    context_text = "\n".join(context)
    
    try:
        sbar_text = ai_service.generate_sbar(context_text)
        return {"status": "success", "message": f"SBAR Draft:\n{sbar_text}"}
    except Exception as e:
        return {"status": "error", "message": f"Failed to generate SBAR: {str(e)}"}

def _execute_generate_sbar(db: Session, params: dict):
    patient_id = params.get("patient_id")
    
    # Reuse Logic: Fetch Data Snapshot for Context
    vitals = db.query(models.VitalSign).filter(models.VitalSign.patient_id == patient_id).order_by(models.VitalSign.recorded_at.desc()).limit(3).all()
    notes = db.query(models.ClinicalNote).filter(models.ClinicalNote.patient_id == patient_id).order_by(models.ClinicalNote.created_at.desc()).limit(3).all()
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    
    # Construct Context
    context = []
    if patient:
        context.append(f"Patient Name: {patient.full_name}, DOB: {patient.date_of_birth}")
    if vitals:
        context.append("Recent Vitals: " + ", ".join([f"{v.vital_type}: {v.value}" for v in vitals]))
    if notes:
        context.append("Recent Notes: " + " | ".join([n.note_text for n in notes]))
        
    context_text = "\n".join(context)
    
    try:
        sbar_text = ai_service.generate_sbar(context_text)
        return {"status": "success", "message": f"SBAR Draft:\n{sbar_text}"}
    except Exception as e:
        return {"status": "error", "message": f"Failed to generate SBAR: {str(e)}"}
