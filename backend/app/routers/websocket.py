from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import Dict, List
import asyncio
import json
import random
from datetime import datetime

router = APIRouter()

active_connections: Dict[str, List[WebSocket]] = {}


@router.websocket("/vitals")
async def websocket_vitals(websocket: WebSocket):
    await websocket.accept()
    client_id = str(id(websocket))
    if "vitals" not in active_connections:
        active_connections["vitals"] = []
    active_connections["vitals"].append(websocket)

    try:
        while True:
            # Simulate real-time vital data broadcast
            data = {
                "type": "vitals_update",
                "timestamp": datetime.utcnow().isoformat(),
                "patients": [
                    {
                        "patient_id": f"P{100 + i}",
                        "heart_rate": round(60 + random.random() * 60, 1),
                        "spo2": round(92 + random.random() * 8, 1),
                        "systolic_bp": round(100 + random.random() * 60, 1),
                        "diastolic_bp": round(60 + random.random() * 40, 1),
                        "temperature": round(36.5 + random.random() * 3, 1),
                        "respiratory_rate": round(12 + random.random() * 20, 1),
                    }
                    for i in range(5)
                ],
            }
            await websocket.send_json(data)
            await asyncio.sleep(5)
    except WebSocketDisconnect:
        active_connections["vitals"].remove(websocket)
    except Exception:
        if websocket in active_connections.get("vitals", []):
            active_connections["vitals"].remove(websocket)


@router.websocket("/alerts")
async def websocket_alerts(websocket: WebSocket):
    await websocket.accept()
    if "alerts" not in active_connections:
        active_connections["alerts"] = []
    active_connections["alerts"].append(websocket)

    try:
        while True:
            if random.random() < 0.3:
                severity = random.choice(["medium", "high", "critical"])
                data = {
                    "type": "new_alert",
                    "timestamp": datetime.utcnow().isoformat(),
                    "alert": {
                        "patient_id": f"P{100 + random.randint(0, 20)}",
                        "alert_type": random.choice(["spo2_drop", "heart_rate_spike", "bp_abnormal", "respiratory_distress"]),
                        "severity": severity,
                        "message": f"Alert: {severity.upper()} severity detected",
                        "confidence": round(70 + random.random() * 30, 1),
                    },
                }
                await websocket.send_json(data)
            await asyncio.sleep(10)
    except WebSocketDisconnect:
        active_connections["alerts"].remove(websocket)
    except Exception:
        if websocket in active_connections.get("alerts", []):
            active_connections["alerts"].remove(websocket)
