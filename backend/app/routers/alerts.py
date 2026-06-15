from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from typing import List, Optional
from uuid import UUID
from datetime import datetime

from app.database import async_session
from app.models import Alert, Patient, User
from app.schemas import AlertOut, AlertStatus, RiskLevel
from app.auth import get_current_active_user, RoleChecker

router = APIRouter()


@router.get("/")
async def list_alerts(
    status: Optional[AlertStatus] = None,
    severity: Optional[RiskLevel] = None,
    patient_id: Optional[UUID] = None,
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_active_user),
):
    async with async_session() as session:
        query = select(Alert).order_by(desc(Alert.created_at))
        if status:
            query = query.where(Alert.status == status)
        if severity:
            query = query.where(Alert.severity == severity)
        if patient_id:
            query = query.where(Alert.patient_id == patient_id)
        query = query.offset(skip).limit(limit)
        result = await session.execute(query)
        alerts = result.scalars().all()
        return [
            {
                "id": str(a.id),
                "patient_id": str(a.patient_id),
                "patient_name": f"{a.patient.first_name} {a.patient.last_name}" if a.patient else "Unknown",
                "alert_type": a.alert_type,
                "severity": a.severity.value,
                "message": a.message,
                "confidence": a.confidence,
                "recommended_action": a.recommended_action,
                "status": a.status.value,
                "created_at": a.created_at.isoformat(),
            }
            for a in alerts
        ]


@router.post("/{alert_id}/acknowledge")
async def acknowledge_alert(
    alert_id: UUID,
    current_user: User = Depends(get_current_active_user),
):
    async with async_session() as session:
        alert = await session.get(Alert, alert_id)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        alert.status = AlertStatus.ACKNOWLEDGED
        alert.acknowledged_by = current_user.id
        alert.acknowledged_at = datetime.utcnow()
        await session.commit()
        return {"message": "Alert acknowledged"}


@router.post("/{alert_id}/resolve")
async def resolve_alert(
    alert_id: UUID,
    current_user: User = Depends(get_current_active_user),
):
    async with async_session() as session:
        alert = await session.get(Alert, alert_id)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        alert.status = AlertStatus.RESOLVED
        alert.resolved_at = datetime.utcnow()
        await session.commit()
        return {"message": "Alert resolved"}


@router.post("/{alert_id}/escalate")
async def escalate_alert(
    alert_id: UUID,
    current_user: User = Depends(RoleChecker(["admin", "doctor", "nurse"])),
):
    async with async_session() as session:
        alert = await session.get(Alert, alert_id)
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        alert.status = AlertStatus.ESCALATED
        await session.commit()
        return {"message": "Alert escalated"}


@router.get("/stats/summary")
async def alert_summary(current_user: User = Depends(get_current_active_user)):
    async with async_session() as session:
        active = await session.execute(
            select(func.count(Alert.id)).where(Alert.status == AlertStatus.ACTIVE)
        )
        critical = await session.execute(
            select(func.count(Alert.id)).where(
                (Alert.severity == RiskLevel.CRITICAL) & (Alert.status == AlertStatus.ACTIVE)
            )
        )
        high = await session.execute(
            select(func.count(Alert.id)).where(
                (Alert.severity == RiskLevel.HIGH) & (Alert.status == AlertStatus.ACTIVE)
            )
        )
        return {
            "active_alerts": active.scalar(),
            "critical_alerts": critical.scalar(),
            "high_alerts": high.scalar(),
        }
