"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  BarChart3, Users, Activity, Brain, Clock, Target,
  TrendingUp, Sparkles, Shield, Zap,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  PieChart, Pie, Cell,
} from "recharts";

const wardData = [
  { ward: "ICU-1", patients: 8, alerts: 4, occupancy: 80 },
  { ward: "ICU-2", patients: 10, alerts: 6, occupancy: 90 },
  { ward: "ICU-3", patients: 12, alerts: 8, occupancy: 95 },
  { ward: "Gen-2", patients: 15, alerts: 2, occupancy: 60 },
  { ward: "Gen-3", patients: 22, alerts: 4, occupancy: 70 },
  { ward: "Gen-4", patients: 28, alerts: 5, occupancy: 75 },
];

const alertTrend = [
  { day: "Mon", alerts: 12 }, { day: "Tue", alerts: 18 }, { day: "Wed", alerts: 15 },
  { day: "Thu", alerts: 22 }, { day: "Fri", alerts: 28 }, { day: "Sat", alerts: 20 }, { day: "Sun", alerts: 16 },
];

const predictionAccuracy = [
  { metric: "Precision", value: 88.7 }, { metric: "Recall", value: 92.2 },
  { metric: "F1 Score", value: 90.4 }, { metric: "Accuracy", value: 97.1 },
];

const responseTime = [
  { hour: "00:00", time: 6.2 }, { hour: "04:00", time: 5.8 }, { hour: "08:00", time: 4.5 },
  { hour: "12:00", time: 3.8 }, { hour: "16:00", time: 4.2 }, { hour: "20:00", time: 5.1 },
];

const riskDistribution = [
  { name: "Stable", value: 82, color: "#22C55E" },
  { name: "Monitor", value: 29, color: "#F59E0B" },
  { name: "High Risk", value: 18, color: "#EF4444" },
  { name: "Critical", value: 8, color: "#DC2626" },
];

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    if (!pageRef.current) return;
    const cards = pageRef.current.querySelectorAll(".reveal-card");
    gsap.fromTo(cards, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", delay: 0.2 });
  }, []);

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="reveal-card flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-accent uppercase tracking-widest">Executive Analytics</span>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Analytics</h1>
          <p className="text-sm text-muted mt-1">Hospital-wide performance metrics and insights</p>
        </div>
        <div className="flex items-center gap-2 px-5 py-3 glass-frosted rounded-2xl shadow-soft">
          <Shield className="w-4 h-4 text-success" />
          <span className="text-sm font-bold text-foreground">97.1% Accuracy</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: "Total Patients", value: "142", change: "+12", icon: Users, color: "text-primary" },
          { label: "Critical", value: "8", change: "+2", icon: Activity, color: "text-critical" },
          { label: "Active Alerts", value: "18", change: "+5", icon: BarChart3, color: "text-accent" },
          { label: "Code Blue", value: "3", change: "+1", icon: Brain, color: "text-warning" },
          { label: "Avg Response", value: "4.2s", change: "-0.8", icon: Clock, color: "text-secondary" },
          { label: "Prediction Acc", value: "97.1%", change: "+1.2", icon: Target, color: "text-success" },
        ].map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="glass-frosted p-5 rounded-3xl shadow-soft border border-white/60">
            <kpi.icon className={`w-5 h-5 ${kpi.color} mb-2`} />
            <div className="text-2xl font-black text-foreground">{kpi.value}</div>
            <div className="text-[10px] text-muted font-semibold uppercase tracking-wider">{kpi.label}</div>
            <div className={`text-xs font-bold mt-1 ${kpi.change.startsWith("+") ? "text-critical" : "text-success"}`}>{kpi.change} this week</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <h3 className="font-bold text-foreground mb-1">Alert Trends</h3>
          <p className="text-[11px] text-muted font-semibold uppercase tracking-wider mb-4">7 Days</p>
          {mounted && <ResponsiveContainer width="100%" height={250}><BarChart data={alertTrend}><CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" /><XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} /><YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "0 8px 30px rgba(148,163,184,0.15)" }} /><Bar dataKey="alerts" fill="#0EA5E9" radius={[10, 10, 0, 0]} /></BarChart></ResponsiveContainer>}
        </div>
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <h3 className="font-bold text-foreground mb-1">Response Time Trend</h3>
          <p className="text-[11px] text-muted font-semibold uppercase tracking-wider mb-4">Average seconds</p>
          {mounted && <ResponsiveContainer width="100%" height={250}><AreaChart data={responseTime}><defs><linearGradient id="respGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#14B8A6" stopOpacity={0.25} /><stop offset="95%" stopColor="#14B8A6" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" /><XAxis dataKey="hour" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} /><YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} /><Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "0 8px 30px rgba(148,163,184,0.15)" }} /><Area type="monotone" dataKey="time" stroke="#14B8A6" strokeWidth={2.5} fill="url(#respGrad)" /></AreaChart></ResponsiveContainer>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <h3 className="font-bold text-foreground mb-1">Ward Performance</h3>
          <p className="text-[11px] text-muted font-semibold uppercase tracking-wider mb-4">Patients vs Alerts</p>
          {mounted && <ResponsiveContainer width="100%" height={220}><BarChart data={wardData} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" /><XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} /><YAxis dataKey="ward" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} width={60} /><Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", boxShadow: "0 8px 30px rgba(148,163,184,0.15)" }} /><Bar dataKey="patients" fill="#0EA5E9" radius={[0, 8, 8, 0]} /><Bar dataKey="alerts" fill="#EF4444" radius={[0, 8, 8, 0]} /></BarChart></ResponsiveContainer>}
        </div>
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <h3 className="font-bold text-foreground mb-1">Risk Distribution</h3>
          <p className="text-[11px] text-muted font-semibold uppercase tracking-wider mb-4">Current patients</p>
          {mounted && <ResponsiveContainer width="100%" height={220}><PieChart><Pie data={riskDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={5} dataKey="value">{riskDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>}
          <div className="grid grid-cols-2 gap-2 mt-2">
            {riskDistribution.map((item) => (<div key={item.name} className="flex items-center gap-2"><div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} /><span className="text-xs text-muted font-medium">{item.name}: {item.value}</span></div>))}
          </div>
        </div>
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <h3 className="font-bold text-foreground mb-1">Prediction Accuracy</h3>
          <p className="text-[11px] text-muted font-semibold uppercase tracking-wider mb-4">Model performance</p>
          <div className="space-y-4">
            {predictionAccuracy.map((item) => (
              <div key={item.metric}>
                <div className="flex items-center justify-between mb-1"><span className="text-sm text-muted font-medium">{item.metric}</span><span className="text-sm font-black text-foreground">{item.value}%</span></div>
                <div className="w-full h-2.5 bg-background-soft rounded-full overflow-hidden"><motion.div initial={{ width: 0 }} animate={{ width: `${item.value}%` }} transition={{ duration: 1.2, delay: 0.3 }} className="h-full bg-gradient-to-r from-primary to-secondary rounded-full" /></div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-background-soft rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="text-center"><div className="text-[10px] text-muted font-semibold uppercase tracking-wider">True Positives</div><div className="text-xl font-black text-success">142</div></div>
              <div className="text-center"><div className="text-[10px] text-muted font-semibold uppercase tracking-wider">False Positives</div><div className="text-xl font-black text-warning">18</div></div>
              <div className="text-center"><div className="text-[10px] text-muted font-semibold uppercase tracking-wider">False Negatives</div><div className="text-xl font-black text-critical">12</div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
