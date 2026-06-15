"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import {
  Users, AlertTriangle, Activity, Brain, TrendingUp,
  ArrowUpRight, ArrowDownRight, Stethoscope, Zap, Clock,
  ChevronRight, ShieldAlert, Sparkles, Radio, Eye, RadioReceiver,
  FileText, Shield, Server,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import HumanBody from "@/components/three/HumanBody";
import AnimatedCounter from "@/components/gsap/AnimatedCounter";
import { useAuthStore } from "@/stores/authStore";

const stats = [
  { label: "Patients Monitored", value: 142, change: "+12", trend: "up", icon: Users, color: "primary" },
  { label: "Critical", value: 8, change: "+2", trend: "up", icon: AlertTriangle, color: "critical" },
  { label: "High Risk", value: 23, change: "-3", trend: "down", icon: ShieldAlert, color: "warning" },
  { label: "Active Alerts", value: 18, change: "+5", trend: "up", icon: Activity, color: "accent" },
];

const mockTrendData = [
  { time: "00:00", patients: 120, critical: 4 },
  { time: "04:00", patients: 125, critical: 5 },
  { time: "08:00", patients: 132, critical: 6 },
  { time: "12:00", patients: 138, critical: 7 },
  { time: "16:00", patients: 140, critical: 8 },
  { time: "20:00", patients: 142, critical: 8 },
];

const riskDistribution = [
  { name: "Stable", value: 82, color: "#22C55E" },
  { name: "Monitor", value: 29, color: "#F59E0B" },
  { name: "High Risk", value: 18, color: "#EF4444" },
  { name: "Critical", value: 8, color: "#DC2626" },
];

const recentAlerts = [
  { id: 1, patient: "P104", type: "spo2_drop", severity: "critical", message: "SpO2 dropped to 84% - Immediate action required", time: "2 min ago", organ: "lungs" },
  { id: 2, patient: "P089", type: "heart_rate_spike", severity: "high", message: "Heart rate elevated at 142 bpm", time: "5 min ago", organ: "heart" },
  { id: 3, patient: "P112", type: "bp_abnormal", severity: "high", message: "Systolic BP at 185 mmHg", time: "8 min ago", organ: "heart" },
  { id: 4, patient: "P205", type: "respiratory_distress", severity: "critical", message: "Respiratory rate 32/min with SpO2 86%", time: "12 min ago", organ: "lungs" },
];

const priorityPatients = [
  { id: "P104", name: "Robert Williams", age: 67, ward: "ICU-3", bed: "12", risk: "critical", organ: "lungs", riskScore: 94 },
  { id: "P089", name: "Margaret Chen", age: 72, ward: "ICU-2", bed: "8", risk: "high", organ: "heart", riskScore: 87 },
  { id: "P112", name: "James Peterson", age: 58, ward: "GW-B", bed: "24", risk: "high", organ: "heart", riskScore: 82 },
  { id: "P205", name: "Lisa Anderson", age: 45, ward: "ICU-1", bed: "5", risk: "critical", organ: "lungs", riskScore: 91 },
  { id: "P078", name: "David Kim", age: 81, ward: "GW-A", bed: "17", risk: "moderate", organ: "brain", riskScore: 64 },
];

function BodyFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-40 h-40 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 animate-pulse" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const pageRef = useRef<HTMLDivElement>(null);
  const [selectedPatient, setSelectedPatient] = useState(priorityPatients[0]);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (!pageRef.current) return;
    const cards = pageRef.current.querySelectorAll(".reveal-card");
    gsap.fromTo(cards, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", delay: 0.2 });
  }, []);

  const getHighlight = () => {
    if (!selectedPatient) return undefined;
    const riskMap: Record<string, string> = { critical: "critical", high: "high", moderate: "moderate" };
    return {
      organ: selectedPatient.organ as any,
      risk: (riskMap[selectedPatient.risk] || "low") as any,
    };
  };

  const welcomeText = user?.role === "admin" ? "Hospital Command Center" :
    user?.role === "doctor" ? `${user.specialization ? user.specialization.charAt(0).toUpperCase() + user.specialization.slice(1) : "Doctor"} Dashboard` :
    user?.role === "nurse" ? "Nurse Station" :
    user?.role === "it" ? "IT Operations Center" : "Command Center";

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header */}
      <div className="reveal-card flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">{welcomeText}</span>
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">Cadre Care Intelligence</h1>
          <p className="text-sm text-muted mt-1">Real-time patient monitoring and AI-powered risk prediction</p>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <Radio className="w-4 h-4 text-success animate-pulse" />
          <span className="text-xs font-bold text-success uppercase tracking-wider">System Online</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="reveal-card glass-frosted p-5 rounded-2xl shadow-soft border border-white/60">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-background-soft flex items-center justify-center">
                <stat.icon className="w-5 h-5 text-foreground" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold ${stat.trend === "up" ? "text-critical" : "text-success"}`}>
                {stat.trend === "up" ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.change}
              </div>
            </div>
            <div className="text-2xl font-black text-foreground">
              <AnimatedCounter value={stat.value} duration={1.5} />
            </div>
            <div className="text-xs text-muted font-medium mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid: 3D Body + Patients + Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* 3D Human Body Centerpiece */}
        <div className="reveal-card xl:col-span-1 glass-frosted rounded-3xl p-6 shadow-soft border border-white/60 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-foreground">Patient Anatomy</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Select a patient to highlight affected regions</p>
            </div>
            <Eye className="w-4 h-4 text-muted-light" />
          </div>
          <div className="flex-1 min-h-[300px] relative">
            {webglFailed ? (
              <BodyFallback />
            ) : (
              <Canvas camera={{ position: [0, 0, 3.5], fov: 45 }} dpr={[1, 1]} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
                <PerformanceMonitor onDecline={() => setWebglFailed(true)} flipflops={3} onFallback={() => setWebglFailed(true)} />
                <Suspense fallback={null}>
                  <HumanBody highlight={getHighlight()} />
                </Suspense>
              </Canvas>
            )}
          </div>
          {selectedPatient && (
            <div className="mt-4 p-3 bg-background-soft rounded-xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs text-muted font-medium">{selectedPatient.id}</span>
                  <div className="text-sm font-bold text-foreground">{selectedPatient.name}</div>
                </div>
                <div className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${selectedPatient.risk === "critical" ? "bg-critical/10 text-critical" : selectedPatient.risk === "high" ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
                  Risk: {selectedPatient.riskScore}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Priority Patients */}
        <div className="reveal-card xl:col-span-1 glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-foreground">Priority Patients</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Highest risk requiring attention</p>
            </div>
            <Link href="/dashboard/patients" className="text-xs text-primary font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {priorityPatients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => setSelectedPatient(patient)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left ${selectedPatient.id === patient.id ? "bg-primary/10 border border-primary/30" : "bg-background-soft hover:bg-white/60"}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black shrink-0 ${patient.risk === "critical" ? "bg-gradient-to-br from-critical to-red-600" : patient.risk === "high" ? "bg-gradient-to-br from-warning to-orange-500" : "bg-gradient-to-br from-success to-emerald-500"}`}>
                  {patient.id}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-foreground truncate">{patient.name}</div>
                  <div className="text-[10px] text-muted font-medium">{patient.ward} / Bed {patient.bed}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className={`text-lg font-black ${patient.risk === "critical" ? "text-critical" : patient.risk === "high" ? "text-warning" : "text-success"}`}>{patient.riskScore}</div>
                  <div className="text-[10px] text-muted uppercase">Risk Score</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="reveal-card xl:col-span-1 glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-foreground">Active Alerts</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Unacknowledged alerts requiring response</p>
            </div>
            <Link href="/dashboard/alerts" className="text-xs text-primary font-bold hover:underline">View All</Link>
          </div>
          <div className="space-y-3">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 bg-background-soft rounded-2xl">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${alert.severity === "critical" ? "bg-critical/10" : "bg-warning/10"}`}>
                  <AlertTriangle className={`w-4 h-4 ${alert.severity === "critical" ? "text-critical" : "text-warning"}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-foreground">{alert.patient}</span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${alert.severity === "critical" ? "bg-critical/10 text-critical" : "bg-warning/10 text-warning"}`}>{alert.severity}</span>
                  </div>
                  <p className="text-xs text-muted mt-0.5 line-clamp-2">{alert.message}</p>
                  <div className="text-[10px] text-muted-light mt-1">{alert.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-foreground">Patient Trend</h3>
            <span className="text-xs text-muted font-medium">24 hours</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockTrendData}>
                <defs>
                  <linearGradient id="patientsGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3} /><stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} /></linearGradient>
                  <linearGradient id="criticalGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#DC2626" stopOpacity={0.3} /><stop offset="95%" stopColor="#DC2626" stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: "#94A3B8" }} />
                <YAxis tick={{ fontSize: 12, fill: "#94A3B8" }} />
                <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(226,232,240,0.5)", borderRadius: "12px", fontSize: 12 }} />
                <Area type="monotone" dataKey="patients" stroke="#0EA5E9" fill="url(#patientsGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="critical" stroke="#DC2626" fill="url(#criticalGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-foreground">Risk Distribution</h3>
            <span className="text-xs text-muted font-medium">All patients</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" strokeWidth={0}>
                  {riskDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", border: "1px solid rgba(226,232,240,0.5)", borderRadius: "12px", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-4 mt-2">
            {riskDistribution.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-[10px] text-muted font-medium">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
