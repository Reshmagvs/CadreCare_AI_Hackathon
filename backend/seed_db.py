import os
import sys

# Add the backend dir to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy import create_engine, inspect
from sqlalchemy.orm import sessionmaker
from app.models import Base, User, UserRole
from app.auth import get_password_hash

DB_PATH = os.path.join(os.path.dirname(__file__), "caresyn_ai.db")
engine = create_engine(f"sqlite:///{DB_PATH}", echo=False)
Session = sessionmaker(bind=engine)

# Create all tables
Base.metadata.create_all(engine)

session = Session()

DEMO_USERS = [
    {"email": "admin@cadrecare.com", "password": "Admin@123", "first_name": "Admin", "last_name": "User", "role": "admin"},
    {"email": "it@cadrecare.com", "password": "IT@123", "first_name": "IT", "last_name": "Operations", "role": "it"},
    {"email": "nurse@cadrecare.com", "password": "Nurse@123", "first_name": "Sarah", "last_name": "Nurse", "role": "nurse"},
    {"email": "cardio@cadrecare.com", "password": "Cardio@123", "first_name": "Michael", "last_name": "Heart", "role": "doctor", "specialization": "cardiologist"},
    {"email": "neuro@cadrecare.com", "password": "Neuro@123", "first_name": "Emma", "last_name": "Neuro", "role": "doctor", "specialization": "neurologist"},
    {"email": "pulmo@cadrecare.com", "password": "Pulmo@123", "first_name": "James", "last_name": "Lung", "role": "doctor", "specialization": "pulmonologist"},
    {"email": "doctor@cadrecare.com", "password": "Doctor@123", "first_name": "David", "last_name": "General", "role": "doctor", "specialization": "general"},
]

for demo in DEMO_USERS:
    existing = session.query(User).filter_by(email=demo["email"]).first()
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
        print(f"Created user: {demo['email']}")
    else:
        print(f"User exists: {demo['email']}")

session.commit()
session.close()
print("\nDatabase seeded successfully!")
print("\nDemo credentials:")
for d in DEMO_USERS:
    print(f"  {d['email']} / {d['password']}")
