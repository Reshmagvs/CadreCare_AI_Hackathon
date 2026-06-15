from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from typing import List
from uuid import UUID
from datetime import datetime, timedelta

from app.database import async_session
from app.models import Patient, Vital, Alert, RiskScore
from app.schemas import VitalCreate, VitalOut
from app.auth import get_current_active_user, RoleChecker
from app.services.ai_engine import AIEngine

router = APIRouter()


@router.post("/", response_model=VitalOut)
async def record_vital(
    vital_data: VitalCreate,
    current_user = Depends(RoleChecker(["admin", "doctor", "nurse"])),
):
    async with async_session() as session:
        patient = await session.get(Patient, vital_data.patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        vital = Vital(**vital_data.model_dump())
        session.add(vital)
        await session.flush()

        # Run AI analysis
        ai = AIEngine()
        vitals_dict = vital_data.model_dump()
        anomaly = ai.detect_anomaly(vitals_dict)
        risk = ai.calculate_risk_score(vitals_dict, patient.age, patient.comorbidities or "")
        prediction = ai.predict_code_blue(vitals_dict, age=patient.age)

        # Update patient risk
        patient.risk_score = risk["score"]
        patient.risk_level = risk["severity"]

        # Save risk score
        risk_score = RiskScore(
            patient_id=patient.id,
            score=risk["score"],
            deterioration_probability=risk["deterioration_probability"],
            severity=risk["severity"],
            factors=str(risk["factors"]),
        )
        session.add(risk_score)

        # Generate alerts for anomalies
        if anomaly["is_anomaly"] and anomaly["alerts"]:
            for alert_data in anomaly["alerts"]:
                alert = Alert(
                    patient_id=patient.id,
                    alert_type=alert_data["type"],
                    severity=alert_data["severity"],
                    message=alert_data["message"],
                    confidence=anomaly["confidence"],
                    recommended_action=prediction.get("explanation", ""),
                )
                session.add(alert)

        # Save prediction
        pred = Prediction(
            patient_id=patient.id,
            prediction_type="code_blue",
            code_blue_risk=prediction["code_blue_risk"],
            cardiac_arrest_risk=prediction["cardiac_arrest_risk"],
            respiratory_failure_risk=prediction["respiratory_failure_risk"],
            icu_escalation_risk=prediction["icu_escalation_risk"],
            time_to_critical=prediction.get("time_to_critical_minutes"),
            explanation=prediction["explanation"],
            model_used=prediction["model_used"],
            confidence=prediction["confidence"],
        )
        session.add(pred)

        await session.commit()
        await session.refresh(vital)
        return vital


@router.get("/patient/{patient_id}", response_model=List[VitalOut])
async def get_patient_vitals(
    patient_id: UUID,
    hours: int = 24,
    current_user = Depends(get_current_active_user),
):
    async with async_session() as session:
        since = datetime.utcnow() - timedelta(hours=hours)
        result = await session.execute(
            select(Vital)
            .where(Vital.patient_id == patient_id)
            .where(Vital.recorded_at >= since)
            .order_by(desc(Vital.recorded_at))
        )
        return result.scalars().all()


@router.get("/patient/{patient_id}/latest")
async def get_latest_vitals(
    patient_id: UUID,
    current_user = Depends(get_current_active_user),
):
    async with async_session() as session:
        result = await session.execute(
            select(Vital)
            .where(Vital.patient_id == patient_id)
            .order_by(desc(Vital.recorded_at))
            .limit(1)
        )
        vital = result.scalar_one_or_none()
        if not vital:
            return {"heart_rate": 72, "spo2": 98, "systolic_bp": 120, "diastolic_bp": 80, "temperature": 37.0, "respiratory_rate": 16}
        return {
            "heart_rate": vital.heart_rate,
            "spo2": vital.spo2,
            "systolic_bp": vital.systolic_bp,
            "diastolic_bp": vital.diastolic_bp,
            "temperature": vital.temperature,
            "respiratory_rate": vital.respiratory_rate,
            "recorded_at": vital.recorded_at.isoformat() if vital.recorded_at else None,
        }
