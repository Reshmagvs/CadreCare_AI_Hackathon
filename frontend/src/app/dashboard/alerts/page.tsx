"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Clock, Shield, Activity, Brain, Wind, Heart, Filter, Bell } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

interface Alert {
  id: string;
  patientId: string;
  patientName: string;
  type: string;
  severity: "critical" | "high" | "moderate" | "low";
  message: string;
  recommendedAction: string;
  responseTime: string;
  organ: string;
  targetRoles: string[];
  status: "active" | "acknowledged" | "resolved";
  time: string;
}

const allAlerts: Alert[] = [
  { id: "A001", patientId: "P104", patientName: "Robert Williams", type: "Cardiac Arrest Risk", severity: "critical", message: "SpO2 dropped to 84% over 18 minutes. Heart rate increased from 78 to 142 bpm.", recommendedAction: "Immediate respiratory assessment. Consider supplemental O2 and ABG.", responseTime: "5 min", organ: "heart", targetRoles: ["admin", "doctor", "nurse"], status: "active", time: "2 min ago" },
  { id: "A002", patientId: "P089", patientName: "Margaret Chen", type: "Hypertensive Crisis", severity: "high", message: "Blood pressure sustained at 185/110 for 45 minutes. Heart rate variability decreasing.", recommendedAction: "Administer antihypertensive protocol. Continuous ECG monitoring.", responseTime: "15 min", organ: "heart", targetRoles: ["admin", "doctor", "nurse"], status: "active", time: "5 min ago" },
  { id: "A003", patientId: "P205", patientName: "Lisa Anderson", type: "Respiratory Failure", severity: "critical", message: "Respiratory rate 32/min with SpO2 at 86%. Acute respiratory distress.", recommendedAction: "Immediate respiratory assessment. Supplemental O2 and ABG.", responseTime: "5 min", organ: "lungs", targetRoles: ["admin", "doctor", "nurse"], status: "active", time: "8 min ago" },
  { id: "A004", patientId: "P112", patientName: "James Peterson", type: "Blood Pressure Abnormal", severity: "high", message: "Systolic BP at 185 mmHg with chest discomfort.", recommendedAction: "Evaluate for hypertensive emergency. Continuous monitoring.", responseTime: "15 min", organ: "heart", targetRoles: ["admin", "doctor", "nurse"], status: "active", time: "12 min ago" },
  { id: "A005", patientId: "SYS", patientName: "System", type: "Sensor Failure", severity: "moderate", message: "Patient sensor P-089 offline for 3 minutes.", recommendedAction: "Check sensor connectivity and replace if needed.", responseTime: "1 hour", organ: "system", targetRoles: ["admin", "it"], status: "active", time: "32 min ago" },
  { id: "A006", patientId: "P078", patientName: "David Kim", type: "Cognitive Decline", severity: "moderate", message: "Speech analysis indicates reduced coherence. Social interaction score decreased.", recommendedAction: "Neurological assessment. Cognitive testing protocol.", responseTime: "1 hour", organ: "brain", targetRoles: ["admin", "doctor"], status: "active", time: "1 hour ago" },
  { id: "A007", patientId: "P156", patientName: "Thomas Brown", type: "Cardiac Event", severity: "critical", message: "Heart rate 158 bpm with hypertensive crisis. BP 195/125.", recommendedAction: "Immediate cardiology review. Prepare for possible intervention.", responseTime: "5 min", organ: "heart", targetRoles: ["admin", "doctor", "nurse"], status: "active", time: "15 min ago" },
];

const severityConfig = {
  critical: { bg: "bg-critical/10", text: "text-critical", badge: "bg-critical text-white", border: "border-critical/30" },
  high: { bg: "bg-warning/10", text: "text-warning", badge: "bg-warning text-white", border: "border-warning/30" },
  moderate: { bg: "bg-accent/10", text: "text-accent", badge: "bg-accent text-white", border: "border-accent/30" },
  low: { bg: "bg-success/10", text: "text-success", badge: "bg-success text-white", border: "border-success/30" },
};

export default function AlertsPage() {
  const { user } = useAuthStore();
  const [filter, setFilter] = useState<"all" | "critical" | "high" | "moderate">("all");
  const [acknowledged, setAcknowledged] = useState<Set<string>>(new Set());

  const visibleAlerts = allAlerts.filter((alert) => {
    if (!user) return false;
    const userRole = user.role;
    const hasRoleAccess = alert.targetRoles.includes(userRole);
    if (!hasRoleAccess) return false;
    if (userRole === "doctor" && user.specialization) {
      const spec = user.specialization;
      if (spec === "cardiologist" && alert.organ !== "heart") return false;
      if (spec === "neurologist" && alert.organ !== "brain") return false;
      if (spec === "pulmonologist" && alert.organ !== "lungs") return false;
    }
    if (filter === "all") return true;
    return alert.severity === filter;
  });

  const handleAcknowledge = (id: string) => {
    setAcknowledged((prev) => new Set(prev).add(id));
  };

  const activeAlerts = visibleAlerts.filter((a) => !acknowledged.has(a.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">Alert Management</h1>
          <p className="text-sm text-muted mt-1">Role-filtered alerts requiring acknowledgment and response</p>
        </div>
        <div className="flex items-center gap-2">
          {(["all", "critical", "high", "moderate"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${filter === f ? "bg-primary text-white shadow-glow" : "bg-background-soft text-muted hover:bg-white/60"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Alerts", value: activeAlerts.length, icon: Bell, color: "text-critical" },
          { label: "Critical", value: activeAlerts.filter((a) => a.severity === "critical").length, icon: AlertTriangle, color: "text-critical" },
          { label: "High", value: activeAlerts.filter((a) => a.severity === "high").length, icon: Shield, color: "text-warning" },
          { label: "Acknowledged", value: acknowledged.size, icon: CheckCircle, color: "text-success" },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-frosted p-5 rounded-2xl shadow-soft border border-white/60">
            <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <div className="text-2xl font-black text-foreground">{stat.value}</div>
            <div className="text-xs text-muted font-medium">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="space-y-3">
        {activeAlerts.length === 0 ? (
          <div className="glass-frosted p-12 rounded-3xl text-center shadow-soft border border-white/60">
            <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
            <h3 className="text-lg font-bold text-foreground">All Caught Up</h3>
            <p className="text-sm text-muted mt-2">No active alerts requiring your attention.</p>
          </div>
        ) : (
          activeAlerts.map((alert, i) => (
            <motion.div key={alert.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className={`glass-frosted rounded-2xl p-5 shadow-soft border ${severityConfig[alert.severity].border} hover:shadow-card-hover transition-all`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${severityConfig[alert.severity].bg}`}>
                    <AlertTriangle className={`w-5 h-5 ${severityConfig[alert.severity].text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-foreground">{alert.type}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${severityConfig[alert.severity].badge}`}>
                        {alert.severity}
                      </span>
                      {alert.patientId !== "SYS" && (
                        <span className="text-[10px] text-muted font-medium">{alert.patientId} / {alert.patientName}</span>
                      )}
                    </div>
                    <p className="text-sm text-muted mt-1">{alert.message}</p>
                    <div className="mt-2 p-2 bg-background-soft rounded-xl">
                      <div className="text-[10px] text-muted font-bold uppercase tracking-wider mb-1">Recommended Action</div>
                      <p className="text-xs text-foreground">{alert.recommendedAction}</p>
                    </div>
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1 text-[10px] text-muted">
                        <Clock className="w-3 h-3" />
                        {alert.time}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-muted">
                        <Activity className="w-3 h-3" />
                        Respond within: {alert.responseTime}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => handleAcknowledge(alert.id)}
                    className="btn-primary text-xs py-2 px-4 shadow-glow">
                    <CheckCircle className="w-3 h-3" />
                    Acknowledge
                  </button>
                  <button className="btn-secondary text-xs py-2 px-4">
                    <Shield className="w-3 h-3" />
                    Escalate
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
