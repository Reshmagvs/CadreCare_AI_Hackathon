from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import timedelta

from app.database import async_session
from app.models import User, Hospital, Department, UserRole, DoctorSpecialization
from app.schemas import UserCreate, UserOut, Token, LoginRequest
from app.auth import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_active_user,
    ACCESS_TOKEN_EXPIRE_MINUTES,
)

router = APIRouter()

DEMO_USERS = [
    {"email": "admin@cadrecare.com", "password": "Admin@123", "first_name": "Admin", "last_name": "User", "role": UserRole.ADMIN},
    {"email": "it@cadrecare.com", "password": "IT@123", "first_name": "IT", "last_name": "Operations", "role": UserRole.IT},
    {"email": "nurse@cadrecare.com", "password": "Nurse@123", "first_name": "Sarah", "last_name": "Nurse", "role": UserRole.NURSE},
    {"email": "cardio@cadrecare.com", "password": "Cardio@123", "first_name": "Michael", "last_name": "Heart", "role": UserRole.DOCTOR, "specialization": DoctorSpecialization.CARDIOLOGIST},
    {"email": "neuro@cadrecare.com", "password": "Neuro@123", "first_name": "Emma", "last_name": "Neuro", "role": UserRole.DOCTOR, "specialization": DoctorSpecialization.NEUROLOGIST},
    {"email": "pulmo@cadrecare.com", "password": "Pulmo@123", "first_name": "James", "last_name": "Lung", "role": UserRole.DOCTOR, "specialization": DoctorSpecialization.PULMONOLOGIST},
    {"email": "doctor@cadrecare.com", "password": "Doctor@123", "first_name": "David", "last_name": "General", "role": UserRole.DOCTOR, "specialization": DoctorSpecialization.GENERAL},
]


async def seed_users():
    async with async_session() as session:
        for demo in DEMO_USERS:
            result = await session.execute(select(User).where(User.email == demo["email"]))
            if not result.scalar_one_or_none():
                user = User(
                    email=demo["email"],
                    hashed_password=get_password_hash(demo["password"]),
                    first_name=demo["first_name"],
                    last_name=demo["last_name"],
                    role=demo["role"],
                    specialization=demo.get("specialization"),
                    is_active=True,
                    is_verified=True,
                )
                session.add(user)
        await session.commit()


@router.post("/seed")
async def seed_endpoint():
    await seed_users()
    return {"status": "seeded"}


@router.post("/register", response_model=UserOut)
async def register(user_data: UserCreate):
    async with async_session() as session:
        result = await session.execute(select(User).where(User.email == user_data.email))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Email already registered")

        # Create hospital if provided
        hospital_id = None
        if user_data.hospital_name:
            hospital = Hospital(name=user_data.hospital_name)
            session.add(hospital)
            await session.flush()
            hospital_id = hospital.id

        # Create department if provided
        department_id = None
        if user_data.department_name and hospital_id:
            dept = Department(name=user_data.department_name, hospital_id=hospital_id)
            session.add(dept)
            await session.flush()
            department_id = dept.id

        user = User(
            email=user_data.email,
            hashed_password=get_password_hash(user_data.password),
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            role=user_data.role,
            hospital_id=hospital_id,
            department_id=department_id,
            is_verified=True,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user


@router.post("/login", response_model=Token)
async def login(credentials: LoginRequest):
    async with async_session() as session:
        result = await session.execute(select(User).where(User.email == credentials.email))
        user = result.scalar_one_or_none()

        if not user or not verify_password(credentials.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )

        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(user.id)}, expires_delta=access_token_expires
        )

        return Token(
            access_token=access_token,
            token_type="bearer",
            user=UserOut.model_validate(user),
        )


@router.get("/me", response_model=UserOut)
async def get_me(current_user: User = Depends(get_current_active_user)):
    return current_user
