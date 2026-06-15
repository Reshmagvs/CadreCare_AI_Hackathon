"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import {
  Play, Pause, RotateCcw, Wind, Activity,
  Users, Brain, Sparkles, Radio, ShieldAlert, Zap, ChevronRight,
} from "lucide-react";

const scenarios = [
  { id: "normal_ward", name: "Normal Ward", description: "Stable patients with routine monitoring. All vitals within normal range.", icon: Activity, gradient: "from-emerald-400 to-teal-400", vitals: { heartRate: "72 bpm", spo2: "98%", bp: "118/78", temp: "36.8C", rr: "14/min" }, risk: "Low", patients: 5 },
  { id: "respiratory_emergency", name: "Respiratory Emergency", description: "Acute respiratory distress with rapid SpO2 decline and tachypnea.", icon: Wind, gradient: "from-orange-400 to-red-400", vitals: { heartRate: "142 bpm", spo2: "84%", bp: "165/110", temp: "39.2C", rr: "32/min" }, risk: "Critical", patients: 3 },
  { id: "cardiac_event", name: "Cardiac Event", description: "Cardiac instability with elevated heart rate and hypertensive crisis.", icon: ShieldAlert, gradient: "from-red-400 to-rose-500", vitals: { heartRate: "158 bpm", spo2: "91%", bp: "195/125", temp: "37.5C", rr: "26/min" }, risk: "High", patients: 2 },
  { id: "icu_escalation", name: "ICU Escalation", description: "Multi-system deterioration requiring immediate ICU transfer.", icon: Activity, gradient: "from-purple-400 to-violet-500", vitals: { heartRate: "135 bpm", spo2: "86%", bp: "85/55", temp: "38.8C", rr: "28/min" }, risk: "Critical", patients: 4 },
  { id: "multi_patient_crisis", name: "Multi-Patient Crisis", description: "Multiple patients deteriorating simultaneously. Full team response required.", icon: Users, gradient: "from-red-500 to-orange-500", vitals: { heartRate: "Varies", spo2: "82-95%", bp: "80-180", temp: "35.5-40C", rr: "12-40/min" }, risk: "Critical", patients: 8 },
];

export default function DemoPage() {
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pageRef.current) return;
    const cards = pageRef.current.querySelectorAll(".reveal-card");
    gsap.fromTo(cards, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", delay: 0.2 });
  }, []);

  const runScenario = (id: string) => {
    setActiveScenario(id);
    setIsRunning(true);
    const scenario = scenarios.find((s) => s.id === id);
    setLogs([
      `[${new Date().toLocaleTimeString()}] Initializing ${scenario?.name} scenario...`,
      `[${new Date().toLocaleTimeString()}] Loading patient vitals...`,
      `[${new Date().toLocaleTimeString()}] AI models warming up...`,
      `[${new Date().toLocaleTimeString()}] Scenario active. Monitoring vitals in real-time.`,
    ]);
  };

  const stopScenario = () => { setIsRunning(false); setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] Scenario paused.`]); };
  const reset = () => { setActiveScenario(null); setIsRunning(false); setLogs([]); };
  const currentScenario = scenarios.find((s) => s.id === activeScenario);

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="reveal-card flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-warning" />
            <span className="text-xs font-bold text-warning uppercase tracking-widest">Demo Mode</span>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Hackathon Demo</h1>
          <p className="text-sm text-muted mt-1">Simulate realistic emergency scenarios for judges</p>
        </div>
        <div className="flex items-center gap-2 px-5 py-3 glass-frosted rounded-2xl shadow-soft">
          <Radio className="w-4 h-4 text-success animate-pulse" />
          <span className="text-sm font-bold text-foreground">{isRunning ? "Running" : "Ready"}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {scenarios.map((scenario, i) => {
          const Icon = scenario.icon;
          const isActive = activeScenario === scenario.id;
          return (
            <motion.button key={scenario.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} onClick={() => runScenario(scenario.id)} disabled={isRunning && !isActive}
              className={`p-6 rounded-3xl text-left transition-all duration-500 ${isActive ? `bg-gradient-to-br ${scenario.gradient} text-white shadow-glow scale-[1.02]` : "glass-frosted shadow-soft border border-white/60 hover:shadow-card-hover hover:-translate-y-1"} ${isRunning && !isActive ? "opacity-50 cursor-not-allowed" : ""}`}>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${isActive ? "bg-white/20" : `bg-gradient-to-br ${scenario.gradient}`}`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <h3 className={`font-bold text-lg mb-1 ${isActive ? "text-white" : "text-foreground"}`}>{scenario.name}</h3>
              <p className={`text-sm mb-4 ${isActive ? "text-white/80" : "text-muted"}`}>{scenario.description}</p>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${isActive ? "bg-white/20 text-white" : "bg-background-soft text-muted"}`}>{scenario.patients} Patients</span>
                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${isActive ? "bg-white/20 text-white" : scenario.risk === "Critical" ? "bg-critical/10 text-critical" : "bg-warning/10 text-warning"}`}>{scenario.risk}</span>
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {currentScenario && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} className="glass-frosted rounded-3xl p-8 shadow-soft border border-white/60">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${currentScenario.gradient} flex items-center justify-center shadow-glow`}>
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-xl">{currentScenario.name}</h3>
                  <p className="text-sm text-muted">Live simulation running</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {isRunning ? (
                  <button onClick={stopScenario} className="btn-secondary flex items-center gap-2 text-sm py-3 px-5"><Pause className="w-4 h-4" />Pause</button>
                ) : (
                  <button onClick={() => setIsRunning(true)} className="btn-primary flex items-center gap-2 text-sm py-3 px-5"><Play className="w-4 h-4" />Resume</button>
                )}
                <button onClick={reset} className="btn-secondary flex items-center gap-2 text-sm py-3 px-5"><RotateCcw className="w-4 h-4" />Reset</button>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              {Object.entries(currentScenario.vitals).map(([key, value]) => (
                <div key={key} className="p-4 bg-background-soft rounded-2xl text-center">
                  <div className="text-[10px] text-muted font-semibold uppercase tracking-wider mb-1">{key.replace(/([A-Z])/g, " $1").trim()}</div>
                  <div className="text-lg font-black text-foreground">{value}</div>
                </div>
              ))}
            </div>
            <div className="bg-slate-900 rounded-2xl p-5 font-mono text-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">AI Engine Log</span>
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {logs.map((log, i) => (<div key={i} className="text-slate-300 text-xs">{log}</div>))}
                {isRunning && <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity }} className="text-emerald-400">_</motion.div>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
