import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, DateTime, Text, Boolean, ForeignKey, Enum
# UUID replaced with String(36) for SQLite compatibility
from sqlalchemy.orm import relationship
import enum

from app.database import Base


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    NURSE = "nurse"
    EMERGENCY = "emergency"
    IT = "it"


class DoctorSpecialization(str, enum.Enum):
    CARDIOLOGIST = "cardiologist"
    NEUROLOGIST = "neurologist"
    PULMONOLOGIST = "pulmonologist"
    GENERAL = "general"


class RiskLevel(str, enum.Enum):
    STABLE = "stable"
    MONITOR = "monitor"
    HIGH = "high"
    CRITICAL = "critical"


class AlertStatus(str, enum.Enum):
    ACTIVE = "active"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"
    ESCALATED = "escalated"


class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    role = Column(String(50), nullable=False, default="doctor")
    specialization = Column(String(50), nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    hospital_id = Column(String(36), ForeignKey("hospitals.id"), nullable=True)
    department_id = Column(String(36), ForeignKey("departments.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="users")
    department = relationship("Department", back_populates="users")
    assigned_patients = relationship("Patient", foreign_keys="Patient.assigned_doctor_id", back_populates="doctor")
    nurse_patients = relationship("Patient", foreign_keys="Patient.assigned_nurse_id", back_populates="nurse")
    notifications = relationship("Notification", back_populates="user")
    audit_logs = relationship("AuditLog", back_populates="user")


class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    address = Column(Text)
    city = Column(String(100))
    country = Column(String(100))
    phone = Column(String(50))
    email = Column(String(255))
    license_number = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)

    users = relationship("User", back_populates="hospital")
    departments = relationship("Department", back_populates="hospital")
    wards = relationship("Ward", back_populates="hospital")


class Department(Base):
    __tablename__ = "departments"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    hospital_id = Column(String(36), ForeignKey("hospitals.id"), nullable=False)
    description = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="departments")
    users = relationship("User", back_populates="department")


class Ward(Base):
    __tablename__ = "wards"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    floor = Column(Integer, nullable=False)
    hospital_id = Column(String(36), ForeignKey("hospitals.id"), nullable=False)
    total_beds = Column(Integer, default=20)
    created_at = Column(DateTime, default=datetime.utcnow)

    hospital = relationship("Hospital", back_populates="wards")
    rooms = relationship("Room", back_populates="ward")


class Room(Base):
    __tablename__ = "rooms"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    room_number = Column(String(20), nullable=False)
    ward_id = Column(String(36), ForeignKey("wards.id"), nullable=False)
    total_beds = Column(Integer, default=4)
    created_at = Column(DateTime, default=datetime.utcnow)

    ward = relationship("Ward", back_populates="rooms")
    patients = relationship("Patient", back_populates="room")


class Patient(Base):
    __tablename__ = "patients"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    patient_id = Column(String(20), unique=True, nullable=False, index=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(20), nullable=False)
    admission_date = Column(DateTime, default=datetime.utcnow)
    ward_id = Column(String(36), ForeignKey("wards.id"), nullable=True)
    room_id = Column(String(36), ForeignKey("rooms.id"), nullable=True)
    bed_number = Column(String(20), nullable=True)
    medical_history = Column(Text)
    comorbidities = Column(Text)
    specialization_tags = Column(Text, default="")  # comma-separated: cardiologist,neurologist,pulmonologist
    current_status = Column(String(50), default="Admitted")
    assigned_doctor_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    assigned_nurse_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    risk_level = Column(String(50), default="stable")
    risk_score = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    room = relationship("Room", back_populates="patients")
    doctor = relationship("User", foreign_keys=[assigned_doctor_id], back_populates="assigned_patients")
    nurse = relationship("User", foreign_keys=[assigned_nurse_id], back_populates="nurse_patients")
    vitals = relationship("Vital", back_populates="patient", order_by="Vital.recorded_at.desc()")
    alerts = relationship("Alert", back_populates="patient", order_by="Alert.created_at.desc()")
    predictions = relationship("Prediction", back_populates="patient", order_by="Prediction.created_at.desc()")
    risk_scores = relationship("RiskScore", back_populates="patient", order_by="RiskScore.calculated_at.desc()")


class Vital(Base):
    __tablename__ = "vitals"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    heart_rate = Column(Float)
    spo2 = Column(Float)
    systolic_bp = Column(Float)
    diastolic_bp = Column(Float)
    temperature = Column(Float)
    respiratory_rate = Column(Float)
    body_position = Column(String(50), default="Supine")
    bed_exit = Column(Boolean, default=False)
    pressure_distribution = Column(Float, default=0.0)
    respiratory_pattern = Column(String(50), default="Normal")
    sleep_quality = Column(Integer, default=80)
    speech_analysis = Column(String(50), default="Normal")
    social_interaction = Column(Integer, default=50)
    mobility_tracking = Column(Float, default=0.0)
    recorded_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="vitals")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    alert_type = Column(String(100), nullable=False)
    severity = Column(String(50), nullable=False, default="stable")
    message = Column(Text, nullable=False)
    confidence = Column(Float, default=0.0)
    recommended_action = Column(Text)
    status = Column(String(50), default="active")
    target_roles = Column(String(255), default="admin,doctor,nurse")  # comma-separated roles
    acknowledged_by = Column(String(36), ForeignKey("users.id"), nullable=True)
    acknowledged_at = Column(DateTime, nullable=True)
    resolved_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="alerts")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    prediction_type = Column(String(100), nullable=False)
    code_blue_risk = Column(Float, default=0.0)
    cardiac_arrest_risk = Column(Float, default=0.0)
    heart_failure_risk = Column(Float, default=0.0)
    respiratory_failure_risk = Column(Float, default=0.0)
    alzheimer_risk = Column(Float, default=0.0)
    dementia_risk = Column(Float, default=0.0)
    sleep_disorder_risk = Column(Float, default=0.0)
    fall_risk = Column(Float, default=0.0)
    pressure_ulcer_risk = Column(Float, default=0.0)
    stroke_risk = Column(Float, default=0.0)
    icu_escalation_risk = Column(Float, default=0.0)
    time_to_critical = Column(Integer)
    explanation = Column(Text)
    shap_explanation = Column(Text)
    recommended_actions = Column(Text)
    model_used = Column(String(50))
    confidence = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="predictions")


class RiskScore(Base):
    __tablename__ = "risk_scores"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    patient_id = Column(String(36), ForeignKey("patients.id"), nullable=False)
    score = Column(Float, nullable=False)
    deterioration_probability = Column(Float)
    severity = Column(String(50), nullable=False, default="stable")
    factors = Column(Text)
    calculated_at = Column(DateTime, default=datetime.utcnow)

    patient = relationship("Patient", back_populates="risk_scores")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=uuid.uuid4)
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(100))
    entity_id = Column(String(100))
    details = Column(Text)
    ip_address = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="audit_logs")
