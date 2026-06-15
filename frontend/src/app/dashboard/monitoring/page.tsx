"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  Activity, Wind, Thermometer, Gauge, TrendingUp,
  Sparkles, User, Radio,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area,
} from "recharts";

const patients = [
  { id: "P104", name: "Robert Williams", age: 67, ward: "ICU-3", bed: "12", risk: "critical" },
  { id: "P089", name: "Margaret Chen", age: 72, ward: "ICU-2", bed: "8", risk: "high" },
  { id: "P112", name: "James Miller", age: 58, ward: "Gen-4", bed: "24", risk: "high" },
  { id: "P095", name: "Lisa Johnson", age: 45, ward: "Gen-3", bed: "15", risk: "monitor" },
];

function ECGCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let offset = 0;
    let animationId: number;
    const resize = () => {
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
      ctx.scale(2, 2);
    };
    resize();
    window.addEventListener("resize", resize);
    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const t = (x + offset) * 0.05;
        let y = h / 2;
        const beatPhase = (t % 6.28) / 6.28;
        if (beatPhase > 0.15 && beatPhase < 0.2) y -= 15 * Math.sin((beatPhase - 0.15) * 20);
        else if (beatPhase > 0.2 && beatPhase < 0.25) y += 25 * Math.sin((beatPhase - 0.2) * 20);
        else if (beatPhase > 0.25 && beatPhase < 0.3) y -= 10 * Math.sin((beatPhase - 0.25) * 20);
        else if (beatPhase > 0.35 && beatPhase < 0.4) y += 8 * Math.sin((beatPhase - 0.35) * 20);
        else if (beatPhase > 0.5 && beatPhase < 0.55) y -= 5 * Math.sin((beatPhase - 0.5) * 20);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      offset += 1.5;
      animationId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animationId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="w-full h-32 rounded-2xl bg-critical/5" />;
}

const hrData = Array.from({ length: 20 }, (_, i) => ({ time: `${i * 3}s`, value: 72 + Math.sin(i * 0.5) * 15 + Math.random() * 5 }));
const spo2Data = Array.from({ length: 20 }, (_, i) => ({ time: `${i * 3}s`, value: 96 + Math.sin(i * 0.3) * 3 + Math.random() * 1 }));
const bpData = Array.from({ length: 20 }, (_, i) => ({ time: `${i * 3}s`, sys: 118 + Math.sin(i * 0.4) * 10, dia: 78 + Math.sin(i * 0.4) * 5 }));
const tempData = Array.from({ length: 20 }, (_, i) => ({ time: `${i * 3}s`, value: 36.8 + Math.sin(i * 0.2) * 0.5 + Math.random() * 0.1 }));

export default function MonitoringPage() {
  const [selectedPatient, setSelectedPatient] = useState(patients[0]);
  const [mounted, setMounted] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    if (!pageRef.current) return;
    const cards = pageRef.current.querySelectorAll(".reveal-card");
    gsap.fromTo(cards, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", delay: 0.2 });
  }, []);

  const vitals = [
    { label: "Heart Rate", value: "142", unit: "bpm", icon: Activity, color: "critical", trend: "+18", normal: "60-100" },
    { label: "SpO2", value: "84", unit: "%", icon: Wind, color: "critical", trend: "-12", normal: "95-100" },
    { label: "Blood Pressure", value: "165/110", unit: "mmHg", icon: Gauge, color: "warning", trend: "+25", normal: "120/80" },
    { label: "Temperature", value: "39.2", unit: "°C", icon: Thermometer, color: "warning", trend: "+1.8", normal: "36.5-37.5" },
    { label: "Respiratory Rate", value: "32", unit: "/min", icon: Activity, color: "critical", trend: "+12", normal: "12-20" },
    { label: "ECG Status", value: "Tachycardia", unit: "", icon: Activity, color: "critical", trend: "Abnormal", normal: "Normal Sinus" },
  ];

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="reveal-card flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">Live Monitoring</span>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Real-Time Vitals</h1>
          <p className="text-sm text-muted mt-1">Continuous patient monitoring with AI-powered anomaly detection</p>
        </div>
        <div className="flex items-center gap-2 px-5 py-3 glass-frosted rounded-2xl shadow-soft">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-sm font-bold text-foreground">Live Stream</span>
        </div>
      </div>

      <div className="reveal-card flex items-center gap-3 overflow-x-auto pb-2">
        {patients.map((p) => (
          <button key={p.id} onClick={() => setSelectedPatient(p)} className={`flex items-center gap-3 px-5 py-3 rounded-2xl text-left transition-all duration-300 flex-shrink-0 ${selectedPatient.id === p.id ? "bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/20 shadow-soft" : "bg-background-soft border-2 border-transparent hover:bg-white hover:shadow-soft"}`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.risk === "critical" ? "bg-critical/10" : p.risk === "high" ? "bg-warning/10" : "bg-primary/10"}`}>
              <User className={`w-5 h-5 ${p.risk === "critical" ? "text-critical" : p.risk === "high" ? "text-warning" : "text-primary"}`} />
            </div>
            <div>
              <div className="text-sm font-bold text-foreground">{p.name}</div>
              <div className="text-[10px] text-muted font-medium">{p.id} · {p.ward}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {vitals.map((vital, i) => (
          <motion.div key={vital.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className={`reveal-card glass-frosted p-5 rounded-3xl shadow-soft border border-white/60 hover:shadow-card-hover transition-all duration-500 ${vital.color === "critical" ? "glow-critical" : ""}`}>
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${vital.color === "critical" ? "bg-critical/10" : vital.color === "warning" ? "bg-warning/10" : "bg-primary/10"}`}>
                <vital.icon className={`w-5 h-5 ${vital.color === "critical" ? "text-critical" : vital.color === "warning" ? "text-warning" : "text-primary"}`} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${vital.trend.startsWith("+") || vital.trend === "Abnormal" ? "bg-critical/10 text-critical" : "bg-success/10 text-success"}`}>{vital.trend}</span>
            </div>
            <div className="flex items-baseline gap-1 mb-1">
              <span className={`text-3xl font-black ${vital.color === "critical" ? "text-critical" : "text-foreground"}`}>{vital.value}</span>
              <span className="text-sm text-muted font-medium">{vital.unit}</span>
            </div>
            <div className="text-[10px] text-muted font-medium uppercase tracking-wider">{vital.label}</div>
            <div className="text-[10px] text-muted-light mt-1">Normal: {vital.normal}</div>
          </motion.div>
        ))}
      </div>

      <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-critical/10 flex items-center justify-center">
              <Activity className="w-5 h-5 text-critical animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Live ECG</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Real-time waveform</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-critical/10 text-critical text-xs font-bold rounded-full">Abnormal</span>
        </div>
        <ECGCanvas />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[
          { title: "Heart Rate Trend", data: hrData, color: "#EF4444", key: "value" },
          { title: "SpO2 Trend", data: spo2Data, color: "#0EA5E9", key: "value" },
          { title: "Blood Pressure", data: bpData, color: "#8B5CF6", keys: ["sys", "dia"], labels: ["Systolic", "Diastolic"] },
          { title: "Temperature", data: tempData, color: "#F59E0B", key: "value" },
        ].map((chart, i) => (
          <div key={i} className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
            <h3 className="font-bold text-foreground mb-1">{chart.title}</h3>
            <p className="text-[11px] text-muted font-semibold uppercase tracking-wider mb-4">Last 60 seconds</p>
            {mounted && (
              <ResponsiveContainer width="100%" height={200}>
                {chart.keys ? (
                  <LineChart data={chart.data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="time" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "0 8px 30px rgba(148,163,184,0.15)" }} />
                    <Line type="monotone" dataKey={chart.keys[0]} stroke="#EF4444" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey={chart.keys[1]} stroke="#0EA5E9" strokeWidth={2} dot={false} />
                  </LineChart>
                ) : (
                  <AreaChart data={chart.data}>
                    <defs>
                      <linearGradient id={`grad${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chart.color} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={chart.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="time" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "0 8px 30px rgba(148,163,184,0.15)" }} />
                    <Area type="monotone" dataKey={chart.key} stroke={chart.color} strokeWidth={2.5} fill={`url(#grad${i})`} />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
