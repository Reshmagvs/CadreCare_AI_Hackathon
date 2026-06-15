from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager

from app.database import engine, Base
from app.routers import auth, patients, vitals, alerts, predictions, analytics, websocket, demo
from app.routers.auth import seed_users
from app.services.ai_engine import AIEngine


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    try:
        await seed_users()
    except Exception as e:
        print(f"Seed warning: {e}")
    app.state.ai_engine = AIEngine()
    yield
    await engine.dispose()


app = FastAPI(
    title="Cadre Care",
    description="AI-Powered Critical Patient Monitoring & Response Intelligence System",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(vitals.router, prefix="/api/vitals", tags=["Vitals"])
app.include_router(alerts.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(predictions.router, prefix="/api/predictions", tags=["Predictions"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(demo.router, prefix="/api/demo", tags=["Demo"])
app.include_router(websocket.router, prefix="/ws", tags=["WebSocket"])


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "CareSync AI"}
