import asyncio
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from app.models import Base, User
from app.auth import get_password_hash

engine = create_async_engine("sqlite+aiosqlite:///./caresyn_ai.db", echo=False)
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

DEMO_USERS = [
    {"email": "admin@cadrecare.com", "password": "Admin@123", "first_name": "Admin", "last_name": "User", "role": "admin"},
    {"email": "it@cadrecare.com", "password": "IT@123", "first_name": "IT", "last_name": "Operations", "role": "it"},
    {"email": "nurse@cadrecare.com", "password": "Nurse@123", "first_name": "Sarah", "last_name": "Nurse", "role": "nurse"},
    {"email": "cardio@cadrecare.com", "password": "Cardio@123", "first_name": "Michael", "last_name": "Heart", "role": "doctor", "specialization": "cardiologist"},
    {"email": "neuro@cadrecare.com", "password": "Neuro@123", "first_name": "Emma", "last_name": "Neuro", "role": "doctor", "specialization": "neurologist"},
    {"email": "pulmo@cadrecare.com", "password": "Pulmo@123", "first_name": "James", "last_name": "Lung", "role": "doctor", "specialization": "pulmonologist"},
    {"email": "doctor@cadrecare.com", "password": "Doctor@123", "first_name": "David", "last_name": "General", "role": "doctor", "specialization": "general"},
]

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    async with async_session() as session:
        for demo in DEMO_USERS:
            from sqlalchemy import select
            result = await session.execute(select(User).where(User.email == demo["email"]))
            existing = result.scalar_one_or_none()
            if not existing:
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
                print(f"Created: {demo['email']}")
            else:
                print(f"Exists: {demo['email']}")
        await session.commit()
    
    await engine.dispose()
    print("\nSeeding complete!")

if __name__ == "__main__":
    asyncio.run(seed())
