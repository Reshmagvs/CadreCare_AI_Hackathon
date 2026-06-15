from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import random
from datetime import datetime, timedelta

from app.database import async_session
from app.models import Patient, Vital, Alert, Prediction, RiskScore, Ward, Room, RiskLevel, AlertStatus
from app.auth import get_current_active_user, RoleChecker
from app.services.ai_engine import AIEngine

router = APIRouter()

SCENARIOS = {
    "normal_ward": {
        "name": "Normal Ward",
        "description": "Stable patients with routine monitoring",
        "vitals_range": {
            "heart_rate": (60, 90),
            "spo2": (95, 99),
            "systolic_bp": (110, 130),
            "diastolic_bp": (70, 85),
            "temperature": (36.5, 37.2),
            "respiratory_rate": (12, 18),
        },
    },
    "respiratory_emergency": {
        "name": "Respiratory Emergency",
        "description": "Patient with acute respiratory distress",
        "vitals_range": {
            "heart_rate": (110, 140),
            "spo2": (82, 90),
            "systolic_bp": (90, 120),
            "diastolic_bp": (60, 80),
            "temperature": (37.5, 39.0),
            "respiratory_rate": (28, 40),
        },
    },
    "cardiac_event": {
        "name": "Cardiac Event",
        "description": "Patient showing signs of cardiac instability",
        "vitals_range": {
            "heart_rate": (140, 180),
            "spo2": (90, 96),
            "systolic_bp": (160, 200),
            "diastolic_bp": (100, 130),
            "temperature": (36.5, 37.5),
            "respiratory_rate": (20, 30),
        },
    },
    "icu_escalation": {
        "name": "ICU Escalation",
        "description": "Multi-system deterioration requiring ICU transfer",
        "vitals_range": {
            "heart_rate": (120, 160),
            "spo2": (85, 92),
            "systolic_bp": (80, 110),
            "diastolic_bp": (50, 70),
            "temperature": (36.0, 39.5),
            "respiratory_rate": (25, 35),
        },
    },
    "multi_patient_crisis": {
        "name": "Multi-Patient Crisis",
        "description": "Multiple patients deteriorating simultaneously",
        "vitals_range": {
            "heart_rate": (100, 170),
            "spo2": (80, 95),
            "systolic_bp": (80, 180),
            "diastolic_bp": (50, 110),
            "temperature": (35.5, 40.0),
            "respiratory_rate": (12, 40),
        },
    },
}


@router.get("/scenarios")
async def list_scenarios(current_user = Depends(get_current_active_user)):
    return [
        {"id": k, "name": v["name"], "description": v["description"]}
        for k, v in SCENARIOS.items()
    ]


@router.post("/run/{scenario_id}")
async def run_scenario(
    scenario_id: str,
    patient_count: int = 5,
    current_user = Depends(RoleChecker(["admin", "doctor"])),
):
    if scenario_id not in SCENARIOS:
        return {"error": "Unknown scenario"}

    scenario = SCENARIOS[scenario_id]
    vr = scenario["vitals_range"]
    ai = AIEngine()
    generated_patients = []

    async with async_session() as session:
        for i in range(patient_count):
            patient = Patient(
                patient_id=f"DEMO-{scenario_id.upper()}-{i+1:03d}",
                first_name=random.choice(["John", "Jane", "Michael", "Sarah", "David", "Emma", "Robert", "Lisa"]),
                last_name=random.choice(["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis"]),
                age=random.randint(35, 85),
                gender=random.choice(["Male", "Female"]),
                medical_history=random.choice(["Hypertension", "Diabetes", "COPD", "CHF", "None"]),
                comorbidities=random.choice(["Diabetes, Hypertension", "COPD", "CKD", ""]),
                is_active=True,
            )
            session.add(patient)
            await session.flush()

            vitals = {
                "heart_rate": round(random.uniform(*vr["heart_rate"]), 1),
                "spo2": round(random.uniform(*vr["spo2"]), 1),
                "systolic_bp": round(random.uniform(*vr["systolic_bp"]), 1),
                "diastolic_bp": round(random.uniform(*vr["diastolic_bp"]), 1),
                "temperature": round(random.uniform(*vr["temperature"]), 1),
                "respiratory_rate": round(random.uniform(*vr["respiratory_rate"]), 1),
            }

            vital = Vital(patient_id=patient.id, **vitals)
            session.add(vital)

            risk = ai.calculate_risk_score(vitals, patient.age, patient.comorbidities or "")
            patient.risk_score = risk["score"]
            patient.risk_level = risk["severity"]

            risk_score = RiskScore(
                patient_id=patient.id,
                score=risk["score"],
                deterioration_probability=risk["deterioration_probability"],
                severity=risk["severity"],
                factors=str(risk["factors"]),
            )
            session.add(risk_score)

            prediction = ai.predict_code_blue(vitals, age=patient.age)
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

            anomaly = ai.detect_anomaly(vitals)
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

            generated_patients.append({
                "id": str(patient.id),
                "patient_id": patient.patient_id,
                "name": f"{patient.first_name} {patient.last_name}",
                "risk_score": risk["score"],
                "risk_level": risk["severity"],
                "vitals": vitals,
            })

        await session.commit()

    return {
        "scenario": scenario["name"],
        "patients_generated": len(generated_patients),
        "patients": generated_patients,
    }


@router.post("/clear")
async def clear_demo_data(current_user = Depends(RoleChecker(["admin"]))):
    async with async_session() as session:
        from sqlalchemy import text
        await session.execute(text("DELETE FROM alerts WHERE patient_id IN (SELECT id FROM patients WHERE patient_id LIKE 'DEMO-%')"))
        await session.execute(text("DELETE FROM predictions WHERE patient_id IN (SELECT id FROM patients WHERE patient_id LIKE 'DEMO-%')"))
        await session.execute(text("DELETE FROM risk_scores WHERE patient_id IN (SELECT id FROM patients WHERE patient_id LIKE 'DEMO-%')"))
        await session.execute(text("DELETE FROM vitals WHERE patient_id IN (SELECT id FROM patients WHERE patient_id LIKE 'DEMO-%')"))
        await session.execute(text("DELETE FROM patients WHERE patient_id LIKE 'DEMO-%'"))
        await session.commit()
    return {"message": "Demo data cleared"}
