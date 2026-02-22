from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, Float, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from .database import Base

class UserRole(str, enum.Enum):
    NURSE = "nurse"
    DOCTOR = "doctor"
    ADMIN = "admin"

class RiskLevel(str, enum.Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=True)
    profile_picture_url = Column(Text, nullable=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), default=UserRole.NURSE)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patients_created = relationship("Patient", back_populates="creator")
    notes = relationship("ClinicalNote", back_populates="author")
    documents = relationship("Document", back_populates="uploader")
    shift_reports = relationship("ShiftReport", back_populates="generator")

class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(255), index=True, nullable=False)
    date_of_birth = Column(String(50)) # Keeping as string for simplicity or Date
    gender = Column(String(50))
    allergies = Column(Text, nullable=True) # Added for Interaction Checks
    created_by_user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    creator = relationship("User", back_populates="patients_created")
    notes = relationship("ClinicalNote", back_populates="patient")
    documents = relationship("Document", back_populates="patient")
    alerts = relationship("Alert", back_populates="patient")
    medications = relationship("Medication", back_populates="patient")
    vitals = relationship("VitalSign", back_populates="patient")

class VitalType(str, enum.Enum):
    HR = "Heart Rate"
    BP_SYS = "BP Systolic"
    BP_DIA = "BP Diastolic"
    TEMP = "Temperature"
    O2 = "O2 Saturation"
    RESP = "Respiratory Rate"

class VitalSign(Base):
    __tablename__ = "vitals"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    vital_type = Column(String(50), nullable=False)
    value = Column(Float, nullable=False)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="vitals")

class ClinicalNote(Base):
    __tablename__ = "clinical_notes"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    author_user_id = Column(Integer, ForeignKey("users.id"))
    note_text = Column(Text, nullable=False)
    ai_summary = Column(Text)
    ai_risk_level = Column(String(50), default="LOW")
    ai_recommendations = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="notes")
    author = relationship("User", back_populates="notes")

class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    filename = Column(String(255))
    document_type = Column(String(50)) # PDF, TXT, IMG
    extracted_text = Column(Text)
    ai_summary = Column(Text)
    ai_risk_level = Column(Enum(RiskLevel), default=RiskLevel.LOW)
    ai_recommendations = Column(Text)
    visualization_data = Column(Text) # Stores JSON for frontend visualization
    uploaded_by_user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="documents")
    uploader = relationship("User", back_populates="documents")

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    alert_message = Column(Text, nullable=False)
    risk_level = Column(Enum(RiskLevel), default=RiskLevel.HIGH)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="alerts")

class ShiftReport(Base):
    __tablename__ = "shift_reports"

    id = Column(Integer, primary_key=True, index=True)
    generated_by_user_id = Column(Integer, ForeignKey("users.id"))
    report_summary = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    generator = relationship("User", back_populates="shift_reports")

class Medication(Base):
    __tablename__ = "medications"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    name = Column(String(255), nullable=False)
    dosage = Column(String(100))
    frequency = Column(String(100))
    start_date = Column(String(50)) # Simply using string for date yyyy-mm-dd
    end_date = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="medications")
