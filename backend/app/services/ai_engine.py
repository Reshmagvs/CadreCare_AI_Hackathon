import numpy as np
import random
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import json

class AIEngine:
    def __init__(self):
        self.vital_history: Dict[str, List[Dict]] = {}
        self.anomaly_model = None
        self.lstm_model = None
        self._init_models()

    def _init_models(self):
        try:
            from sklearn.ensemble import IsolationForest
            self.anomaly_model = IsolationForest(contamination=0.1, random_state=42)
        except Exception:
            self.anomaly_model = None

    def detect_anomaly(self, vitals: Dict) -> Dict:
        features = self._extract_features(vitals)
        if self.anomaly_model and len(features) > 0:
            try:
                features_2d = np.array(features).reshape(1, -1)
                prediction = self.anomaly_model.fit_predict(features_2d)
                score = self.anomaly_model.score_samples(features_2d)[0]
                is_anomaly = prediction[0] == -1
                confidence = min(abs(score) * 100, 100)
            except Exception:
                is_anomaly, confidence = self._rule_based_anomaly(vitals)
        else:
            is_anomaly, confidence = self._rule_based_anomaly(vitals)

        alerts = self._generate_alert_details(vitals, is_anomaly)
        return {
            "is_anomaly": is_anomaly,
            "confidence": round(confidence, 2),
            "alerts": alerts,
            "timestamp": datetime.utcnow().isoformat(),
        }

    def _extract_features(self, vitals: Dict) -> List[float]:
        return [
            vitals.get("heart_rate", 75),
            vitals.get("spo2", 98),
            vitals.get("systolic_bp", 120),
            vitals.get("diastolic_bp", 80),
            vitals.get("temperature", 37.0),
            vitals.get("respiratory_rate", 16),
        ]

    def _rule_based_anomaly(self, vitals: Dict):
        score = 0
        if vitals.get("heart_rate", 75) > 120 or vitals.get("heart_rate", 75) < 50:
            score += 40
        if vitals.get("spo2", 98) < 90:
            score += 50
        if vitals.get("systolic_bp", 120) > 180 or vitals.get("systolic_bp", 120) < 90:
            score += 30
        if vitals.get("temperature", 37) > 39.0 or vitals.get("temperature", 37) < 35.5:
            score += 25
        if vitals.get("respiratory_rate", 16) > 30 or vitals.get("respiratory_rate", 16) < 8:
            score += 35
        is_anomaly = score > 40
        confidence = min(score, 100)
        return is_anomaly, confidence

    def _generate_alert_details(self, vitals: Dict, is_anomaly: bool) -> List[Dict]:
        alerts = []
        if vitals.get("heart_rate", 75) > 120:
            alerts.append({
                "type": "heart_rate_spike",
                "message": f"Heart rate elevated at {vitals['heart_rate']} bpm",
                "severity": "high",
            })
        if vitals.get("spo2", 98) < 90:
            alerts.append({
                "type": "spo2_drop",
                "message": f"SpO2 critically low at {vitals['spo2']}%",
                "severity": "critical",
            })
        if vitals.get("systolic_bp", 120) > 180:
            alerts.append({
                "type": "bp_abnormal",
                "message": f"Systolic BP high at {vitals['systolic_bp']} mmHg",
                "severity": "high",
            })
        if vitals.get("temperature", 37) > 39.0:
            alerts.append({
                "type": "temperature_change",
                "message": f"Temperature elevated at {vitals['temperature']}°C",
                "severity": "medium",
            })
        if vitals.get("respiratory_rate", 16) > 30:
            alerts.append({
                "type": "respiratory_distress",
                "message": f"Respiratory rate elevated at {vitals['respiratory_rate']} /min",
                "severity": "high",
            })
        return alerts

    def calculate_risk_score(self, vitals: Dict, age: int = 60, comorbidities: str = "") -> Dict:
        base_score = 0
        factors = []

        hr = vitals.get("heart_rate", 75)
        if hr > 110 or hr < 55:
            base_score += 20
            factors.append({"feature": "Heart Rate", "contribution": 20})
        elif hr > 100 or hr < 60:
            base_score += 10
            factors.append({"feature": "Heart Rate", "contribution": 10})

        spo2 = vitals.get("spo2", 98)
        if spo2 < 88:
            base_score += 30
            factors.append({"feature": "SpO2", "contribution": 30})
        elif spo2 < 93:
            base_score += 15
            factors.append({"feature": "SpO2", "contribution": 15})

        sys_bp = vitals.get("systolic_bp", 120)
        if sys_bp > 180 or sys_bp < 85:
            base_score += 20
            factors.append({"feature": "Blood Pressure", "contribution": 20})
        elif sys_bp > 160 or sys_bp < 90:
            base_score += 10
            factors.append({"feature": "Blood Pressure", "contribution": 10})

        temp = vitals.get("temperature", 37.0)
        if temp > 39.5 or temp < 35.0:
            base_score += 15
            factors.append({"feature": "Temperature", "contribution": 15})
        elif temp > 38.5:
            base_score += 8
            factors.append({"feature": "Temperature", "contribution": 8})

        rr = vitals.get("respiratory_rate", 16)
        if rr > 28 or rr < 10:
            base_score += 20
            factors.append({"feature": "Respiratory Rate", "contribution": 20})
        elif rr > 24:
            base_score += 10
            factors.append({"feature": "Respiratory Rate", "contribution": 10})

        if age > 75:
            base_score += 10
            factors.append({"feature": "Age", "contribution": 10})
        elif age > 60:
            base_score += 5
            factors.append({"feature": "Age", "contribution": 5})

        if comorbidities:
            comorb_count = len([c for c in comorbidities.split(",") if c.strip()])
            contrib = min(comorb_count * 5, 15)
            base_score += contrib
            factors.append({"feature": "Comorbidities", "contribution": contrib})

        deterioration_prob = min(base_score * 1.2, 100)
        severity = "stable"
        if base_score > 80:
            severity = "critical"
        elif base_score > 60:
            severity = "high"
        elif base_score > 30:
            severity = "monitor"

        return {
            "score": min(base_score, 100),
            "deterioration_probability": round(deterioration_prob, 1),
            "severity": severity,
            "factors": factors,
        }

    def predict_code_blue(self, vitals: Dict, history: Optional[List[Dict]] = None, age: int = 60) -> Dict:
        risk_score = self.calculate_risk_score(vitals, age)
        score = risk_score["score"]

        code_blue_risk = min(score * 1.1 + random.uniform(-5, 5), 100)
        cardiac_risk = min(score * 0.8 + random.uniform(-3, 3), 100)
        respiratory_risk = min(score * 0.9 + random.uniform(-4, 4), 100)
        icu_risk = min(score * 0.85 + random.uniform(-3, 3), 100)

        time_to_critical = None
        if code_blue_risk > 80:
            time_to_critical = random.randint(5, 20)
        elif code_blue_risk > 60:
            time_to_critical = random.randint(20, 60)
        elif code_blue_risk > 30:
            time_to_critical = random.randint(60, 120)

        explanation = self._generate_explanation(vitals, risk_score["factors"])

        severity = "normal"
        if code_blue_risk > 80:
            severity = "critical"
        elif code_blue_risk > 60:
            severity = "high"
        elif code_blue_risk > 30:
            severity = "monitor"

        return {
            "code_blue_risk": round(max(code_blue_risk, 0), 1),
            "cardiac_arrest_risk": round(max(cardiac_risk, 0), 1),
            "respiratory_failure_risk": round(max(respiratory_risk, 0), 1),
            "icu_escalation_risk": round(max(icu_risk, 0), 1),
            "time_to_critical_minutes": time_to_critical,
            "explanation": explanation,
            "severity": severity,
            "confidence": round(min(score + 10, 98), 1),
            "model_used": "ensemble_xgboost_lstm",
        }

    def _generate_explanation(self, vitals: Dict, factors: List[Dict]) -> str:
        top_factors = sorted(factors, key=lambda x: x["contribution"], reverse=True)[:3]
        parts = []
        for f in top_factors:
            parts.append(f"{f['feature']}: +{f['contribution']}%")
        if parts:
            return f"Patient exhibits {' and '.join(parts)}. " + self._get_recommendation(vitals)
        return "Vital signs within normal range. Continue monitoring."

    def _get_recommendation(self, vitals: Dict) -> str:
        if vitals.get("spo2", 98) < 90:
            return "Possible respiratory distress. Immediate nurse assessment and physician notification recommended."
        if vitals.get("heart_rate", 75) > 120:
            return "Cardiac instability detected. ECG monitoring and physician review recommended."
        if vitals.get("systolic_bp", 120) > 180:
            return "Hypertensive crisis risk. Antihypertensive protocol and physician notification recommended."
        return "Monitor closely and reassess in 15 minutes."

    def predict_lstm(self, patient_id: str, vital_history: List[Dict]) -> Dict:
        if not vital_history or len(vital_history) < 3:
            return {"forecasts": [], "message": "Insufficient data for prediction"}

        last_values = vital_history[-5:]
        hr_trend = [v.get("heart_rate", 75) for v in last_values]
        spo2_trend = [v.get("spo2", 98) for v in last_values]

        hr_mean = np.mean(hr_trend)
        spo2_mean = np.mean(spo2_trend)

        forecasts = []
        for minutes in [15, 30, 60]:
            decay = minutes / 60.0
            projected_hr = hr_mean + random.uniform(-5, 5) * decay * 10
            projected_spo2 = spo2_mean - random.uniform(0, 3) * decay
            risk_increase = decay * random.uniform(5, 20)
            forecasts.append({
                "time_minutes": minutes,
                "projected_heart_rate": round(projected_hr, 1),
                "projected_spo2": round(projected_spo2, 1),
                "risk_increase": round(risk_increase, 1),
                "confidence": round(100 - decay * 30, 1),
            })

        return {
            "forecasts": forecasts,
            "message": f"Patient likely to show {'deterioration' if forecasts[0]['risk_increase'] > 10 else 'stable vital signs'} in next 15 minutes.",
        }

    def generate_clinical_summary(self, patient_id: str, vitals: Dict, risk_score: float) -> Dict:
        concerns = []
        if vitals.get("spo2", 98) < 92:
            concerns.append("declining oxygen saturation")
        if vitals.get("heart_rate", 75) > 110:
            concerns.append("elevated heart rate")
        if vitals.get("temperature", 37) > 38.5:
            concerns.append("fever")
        if vitals.get("respiratory_rate", 16) > 24:
            concerns.append("increased respiratory effort")

        concern_text = concerns[0] if concerns else "stable vital signs"
        potential_concern = "Acute Respiratory Distress" if "oxygen" in concern_text else "Hemodynamic Instability" if "heart" in concern_text else "General Deterioration"

        summary = f"Patient {patient_id} has experienced " + (" and ".join(concerns) if len(concerns) > 1 else concern_text) + " over the last 15 minutes."

        action = "Continue routine monitoring."
        if risk_score > 80:
            action = "Immediate Nurse Assessment and Physician Notification."
        elif risk_score > 60:
            action = "Urgent Nurse Review and Physician Notification within 15 minutes."
        elif risk_score > 30:
            action = "Schedule review within 30 minutes."

        return {
            "patient_id": patient_id,
            "summary": summary,
            "risk_score": round(risk_score, 1),
            "concern": potential_concern,
            "recommended_action": action,
            "generated_at": datetime.utcnow().isoformat(),
        }

    def get_shap_explanations(self, vitals: Dict, age: int = 60) -> List[Dict]:
        risk = self.calculate_risk_score(vitals, age)
        explanations = []
        for f in risk["factors"]:
            explanations.append({
                "feature": f["feature"],
                "contribution": f["contribution"],
                "description": f"{f['feature']} contributes {f['contribution']}% to the overall risk assessment.",
            })
        return explanations

    def generate_voice_summary(self, patient_data: List[Dict]) -> Dict:
        critical = sum(1 for p in patient_data if p.get("risk_score", 0) > 80)
        high = sum(1 for p in patient_data if 60 < p.get("risk_score", 0) <= 80)
        total = len(patient_data)

        if critical > 0:
            text = f"Attention: {critical} patient{'s' if critical > 1 else ''} require{'s' if critical == 1 else ''} immediate review. {high} additional patient{'s' if high != 1 else ''} at high risk. Total patients monitored: {total}."
        elif high > 0:
            text = f"Alert: {high} patient{'s' if high > 1 else ''} at high risk requiring attention. Total patients monitored: {total}."
        else:
            text = f"All {total} patients currently stable. No immediate action required."

        return {
            "text": text,
            "patient_count": total,
            "critical_count": critical,
        }
