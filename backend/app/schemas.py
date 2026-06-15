from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from uuid import UUID
import enum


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


class UserBase(BaseModel):
    email: str
    first_name: str
    last_name: str
    role: UserRole
    specialization: Optional[DoctorSpecialization] = None


class UserCreate(UserBase):
    password: str
    hospital_name: Optional[str] = None
    department_name: Optional[str] = None


class UserOut(UserBase):
    id: UUID
    is_active: bool
    is_verified: bool
    created_at: datetime
    hospital_id: Optional[UUID] = None
    department_id: Optional[UUID] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


class LoginRequest(BaseModel):
    email: str
    password: str


class PatientBase(BaseModel):
    patient_id: str
    first_name: str
    last_name: str
    age: int
    gender: str
    ward_id: Optional[UUID] = None
    room_id: Optional[UUID] = None
    bed_number: Optional[str] = None
    medical_history: Optional[str] = None
    comorbidities: Optional[str] = None
    specialization_tags: Optional[str] = None
    current_status: Optional[str] = "Admitted"
    assigned_doctor_id: Optional[UUID] = None
    assigned_nurse_id: Optional[UUID] = None


class PatientCreate(PatientBase):
    pass


class PatientOut(PatientBase):
    id: UUID
    risk_level: RiskLevel
    risk_score: float
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PatientDetail(PatientOut):
    vitals: List["VitalOut"] = []
    alerts: List["AlertOut"] = []
    predictions: List["PredictionOut"] = []

    class Config:
        from_attributes = True


class VitalBase(BaseModel):
    heart_rate: Optional[float] = None
    spo2: Optional[float] = None
    systolic_bp: Optional[float] = None
    diastolic_bp: Optional[float] = None
    temperature: Optional[float] = None
    respiratory_rate: Optional[float] = None
    body_position: Optional[str] = "Supine"
    bed_exit: Optional[bool] = False
    pressure_distribution: Optional[float] = 0.0
    respiratory_pattern: Optional[str] = "Normal"
    sleep_quality: Optional[int] = 80
    speech_analysis: Optional[str] = "Normal"
    social_interaction: Optional[int] = 50
    mobility_tracking: Optional[float] = 0.0


class VitalCreate(VitalBase):
    patient_id: UUID


class VitalOut(VitalBase):
    id: UUID
    patient_id: UUID
    recorded_at: datetime

    class Config:
        from_attributes = True


class AlertBase(BaseModel):
    patient_id: UUID
    alert_type: str
    severity: RiskLevel
    message: str
    confidence: Optional[float] = 0.0
    recommended_action: Optional[str] = None
    target_roles: Optional[str] = "admin,doctor,nurse"


class AlertOut(AlertBase):
    id: UUID
    status: AlertStatus
    acknowledged_by: Optional[UUID] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PredictionOut(BaseModel):
    id: UUID
    patient_id: UUID
    prediction_type: str
    code_blue_risk: float
    cardiac_arrest_risk: float
    heart_failure_risk: float
    respiratory_failure_risk: float
    alzheimer_risk: float
    dementia_risk: float
    sleep_disorder_risk: float
    fall_risk: float
    pressure_ulcer_risk: float
    stroke_risk: float
    icu_escalation_risk: float
    time_to_critical: Optional[int] = None
    explanation: Optional[str] = None
    shap_explanation: Optional[str] = None
    recommended_actions: Optional[str] = None
    model_used: Optional[str] = None
    confidence: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True


class RiskScoreOut(BaseModel):
    id: UUID
    patient_id: UUID
    score: float
    deterioration_probability: Optional[float] = None
    severity: RiskLevel
    factors: Optional[str] = None
    calculated_at: datetime

    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    total_patients: int
    critical_patients: int
    high_risk_patients: int
    active_alerts: int
    code_blue_predictions: int
    average_response_time: float


class WardOut(BaseModel):
    id: UUID
    name: str
    floor: int
    total_beds: int
    occupied_beds: int
    risk_level: RiskLevel

    class Config:
        from_attributes = True


class NotificationOut(BaseModel):
    id: UUID
    title: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AIExplanation(BaseModel):
    feature: str
    contribution: float
    direction: str


class ClinicalSummary(BaseModel):
    patient_id: str
    summary: str
    risk_score: float
    concern: str
    recommended_action: str
    generated_at: datetime


class SHAPExplanation(BaseModel):
    feature: str
    contribution: float
    description: str


class CodeBluePrediction(BaseModel):
    patient_id: str
    code_blue_risk: float
    cardiac_arrest_risk: float
    respiratory_failure_risk: float
    icu_escalation_risk: float
    time_to_critical_minutes: Optional[int]
    explanation: str
    severity: str


class VoiceSummary(BaseModel):
    text: str
    patient_count: int
    critical_count: int


class DemoScenario(BaseModel):
    id: str
    name: str
    description: str
    duration_minutes: int
