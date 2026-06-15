from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import List, Optional
from uuid import UUID

from app.database import async_session
from app.models import Patient, User, Ward, Room, Vital, Alert, Prediction, RiskScore
from app.schemas import PatientCreate, PatientOut, PatientDetail, RiskLevel
from app.auth import get_current_active_user, RoleChecker

router = APIRouter()


@router.post("/", response_model=PatientOut)
async def create_patient(
    patient_data: PatientCreate,
    current_user: User = Depends(RoleChecker(["admin", "doctor"])),
):
    async with async_session() as session:
        patient = Patient(**patient_data.model_dump())
        session.add(patient)
        await session.commit()
        await session.refresh(patient)
        return patient


@router.get("/", response_model=List[PatientOut])
async def list_patients(
    search: Optional[str] = None,
    risk_level: Optional[RiskLevel] = None,
    ward_id: Optional[UUID] = None,
    is_active: Optional[bool] = True,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_active_user),
):
    async with async_session() as session:
        query = select(Patient).where(Patient.is_active == is_active)
        if risk_level:
            query = query.where(Patient.risk_level == risk_level)
        if ward_id:
            query = query.where(Patient.ward_id == ward_id)
        if search:
            query = query.where(
                and_(
                    Patient.first_name.ilike(f"%{search}%"),
                    Patient.last_name.ilike(f"%{search}%"),
                )
            )
        query = query.offset(skip).limit(limit)
        result = await session.execute(query)
        return result.scalars().all()


@router.get("/{patient_id}", response_model=PatientDetail)
async def get_patient(
    patient_id: UUID,
    current_user: User = Depends(get_current_active_user),
):
    async with async_session() as session:
        result = await session.execute(
            select(Patient).where(Patient.id == patient_id)
        )
        patient = result.scalar_one_or_none()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        return patient


@router.put("/{patient_id}", response_model=PatientOut)
async def update_patient(
    patient_id: UUID,
    patient_data: PatientCreate,
    current_user: User = Depends(RoleChecker(["admin", "doctor"])),
):
    async with async_session() as session:
        result = await session.execute(
            select(Patient).where(Patient.id == patient_id)
        )
        patient = result.scalar_one_or_none()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")

        for field, value in patient_data.model_dump().items():
            setattr(patient, field, value)

        await session.commit()
        await session.refresh(patient)
        return patient


@router.delete("/{patient_id}")
async def delete_patient(
    patient_id: UUID,
    current_user: User = Depends(RoleChecker(["admin"])),
):
    async with async_session() as session:
        result = await session.execute(
            select(Patient).where(Patient.id == patient_id)
        )
        patient = result.scalar_one_or_none()
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        patient.is_active = False
        await session.commit()
        return {"message": "Patient deactivated"}


@router.get("/priority/queue")
async def get_priority_queue(
    current_user: User = Depends(get_current_active_user),
):
    async with async_session() as session:
        result = await session.execute(
            select(Patient)
            .where(Patient.is_active == True)
            .order_by(Patient.risk_score.desc())
            .limit(20)
        )
        patients = result.scalars().all()
        return [
            {
                "id": str(p.id),
                "patient_id": p.patient_id,
                "name": f"{p.first_name} {p.last_name}",
                "risk_score": p.risk_score,
                "risk_level": p.risk_level.value,
                "ward": p.ward_id,
                "bed": p.bed_number,
            }
            for p in patients
        ]
