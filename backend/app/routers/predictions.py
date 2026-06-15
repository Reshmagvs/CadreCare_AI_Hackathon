from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from uuid import UUID
from typing import List

from app.database import async_session
from app.models import Patient, Vital, Prediction
from app.auth import get_current_active_user
from app.services.ai_engine import AIEngine

router = APIRouter()


@router.get("/patient/{patient_id}/code-blue")
async def get_code_blue_prediction(
    patient_id: UUID,
    current_user = Depends(get_current_active_user),
):
    async with async_session() as session:
        patient = await session.get(Patient, patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        # Get latest vitals
        result = await session.execute(
            select(Vital)
            .where(Vital.patient_id == patient_id)
            .order_by(desc(Vital.recorded_at))
            .limit(1)
        )
        latest_vital = result.scalar_one_or_none()

        vitals_dict = {
            "heart_rate": latest_vital.heart_rate if latest_vital else 72,
            "spo2": latest_vital.spo2 if latest_vital else 98,
            "systolic_bp": latest_vital.systolic_bp if latest_vital else 120,
            "diastolic_bp": latest_vital.diastolic_bp if latest_vital else 80,
            "temperature": latest_vital.temperature if latest_vital else 37.0,
            "respiratory_rate": latest_vital.respiratory_rate if latest_vital else 16,
        }

        ai = AIEngine()
        prediction = ai.predict_code_blue(vitals_dict, age=patient.age)

        return {
            "patient_id": str(patient_id),
            "patient_name": f"{patient.first_name} {patient.last_name}",
            **prediction,
        }


@router.get("/patient/{patient_id}/lstm")
async def get_lstm_prediction(
    patient_id: UUID,
    current_user = Depends(get_current_active_user),
):
    async with async_session() as session:
        patient = await session.get(Patient, patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        result = await session.execute(
            select(Vital)
            .where(Vital.patient_id == patient_id)
            .order_by(desc(Vital.recorded_at))
            .limit(20)
        )
        history = result.scalars().all()
        history_list = [
            {
                "heart_rate": v.heart_rate,
                "spo2": v.spo2,
                "systolic_bp": v.systolic_bp,
                "temperature": v.temperature,
                "respiratory_rate": v.respiratory_rate,
            }
            for v in history
        ]

        ai = AIEngine()
        forecast = ai.predict_lstm(str(patient_id), history_list)
        return forecast


@router.get("/patient/{patient_id}/shap")
async def get_shap_explanations(
    patient_id: UUID,
    current_user = Depends(get_current_active_user),
):
    async with async_session() as session:
        patient = await session.get(Patient, patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        result = await session.execute(
            select(Vital)
            .where(Vital.patient_id == patient_id)
            .order_by(desc(Vital.recorded_at))
            .limit(1)
        )
        latest_vital = result.scalar_one_or_none()

        vitals_dict = {
            "heart_rate": latest_vital.heart_rate if latest_vital else 72,
            "spo2": latest_vital.spo2 if latest_vital else 98,
            "systolic_bp": latest_vital.systolic_bp if latest_vital else 120,
            "diastolic_bp": latest_vital.diastolic_bp if latest_vital else 80,
            "temperature": latest_vital.temperature if latest_vital else 37.0,
            "respiratory_rate": latest_vital.respiratory_rate if latest_vital else 16,
        }

        ai = AIEngine()
        explanations = ai.get_shap_explanations(vitals_dict, patient.age)
        return {
            "patient_id": str(patient_id),
            "explanations": explanations,
        }


@router.get("/patient/{patient_id}/clinical-summary")
async def get_clinical_summary(
    patient_id: UUID,
    current_user = Depends(get_current_active_user),
):
    async with async_session() as session:
        patient = await session.get(Patient, patient_id)
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        result = await session.execute(
            select(Vital)
            .where(Vital.patient_id == patient_id)
            .order_by(desc(Vital.recorded_at))
            .limit(1)
        )
        latest_vital = result.scalar_one_or_none()

        vitals_dict = {
            "heart_rate": latest_vital.heart_rate if latest_vital else 72,
            "spo2": latest_vital.spo2 if latest_vital else 98,
            "systolic_bp": latest_vital.systolic_bp if latest_vital else 120,
            "diastolic_bp": latest_vital.diastolic_bp if latest_vital else 80,
            "temperature": latest_vital.temperature if latest_vital else 37.0,
            "respiratory_rate": latest_vital.respiratory_rate if latest_vital else 16,
        }

        ai = AIEngine()
        summary = ai.generate_clinical_summary(patient.patient_id, vitals_dict, patient.risk_score)
        return summary
