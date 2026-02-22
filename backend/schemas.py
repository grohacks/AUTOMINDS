from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    NURSE = "nurse"
    DOCTOR = "doctor"
    ADMIN = "admin"

class RiskLevel(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole = UserRole.NURSE

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    profile_picture_url: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(UserBase):
    id: int
    profile_picture_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class PatientBase(BaseModel):
    full_name: str
    date_of_birth: str
    gender: str

class PatientCreate(PatientBase):
    pass

class Patient(PatientBase):
    id: int
    allergies: Optional[str] = None
    created_by_user_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class ClinicalNoteBase(BaseModel):
    note_text: str

class ClinicalNoteCreate(ClinicalNoteBase):
    patient_id: int

class ClinicalNote(ClinicalNoteBase):
    id: int
    patient_id: int
    author_user_id: int
    ai_summary: Optional[str] = None
    ai_risk_level: Optional[str] = None
    ai_recommendations: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class DocumentBase(BaseModel):
    filename: str
    document_type: str

class Document(DocumentBase):
    id: int
    patient_id: int
    extracted_text: Optional[str] = None
    ai_summary: Optional[str] = None
    ai_risk_level: Optional[RiskLevel] = None
    ai_recommendations: Optional[str] = None
    visualization_data: Optional[str] = None
    uploaded_by_user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class AlertBase(BaseModel):
    alert_message: str
    risk_level: RiskLevel

class Alert(AlertBase):
    id: int
    patient_id: int
    patient: Optional[Patient] = None
    is_resolved: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ShiftReportCreate(BaseModel):
    pass

class ShiftReport(BaseModel):
    id: int
    generated_by_user_id: int
    report_summary: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class ChatRequest(BaseModel):
    patient_id: int
    question: str

class ChatResponse(BaseModel):
    answer: str

class MedicationBase(BaseModel):
    name: str
    dosage: str
    frequency: str
    start_date: str
    end_date: Optional[str] = None
    is_active: bool = True

class MedicationCreate(MedicationBase):
    patient_id: int

class Medication(MedicationBase):
    id: int
    patient_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class VitalType(str, Enum):
    HR = "Heart Rate"
    BP_SYS = "BP Systolic"
    BP_DIA = "BP Diastolic"
    TEMP = "Temperature"
    O2 = "O2 Saturation"
    RESP = "Respiratory Rate"

class VitalSignBase(BaseModel):
    vital_type: VitalType
    value: float

class VitalSignCreate(VitalSignBase):
    patient_id: int

class VitalSign(VitalSignBase):
    id: int
    patient_id: int
    recorded_at: datetime

    class Config:
        from_attributes = True
