"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, TrendingUp, AlertTriangle, ChevronRight, Sparkles, Shield,
  Activity, Heart, Wind, Moon, Footprints, Bed, User, Brain as BrainIcon,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

interface Prediction {
  patientId: string;
  patientName: string;
  overallRisk: number;
  risks: {
    cardiacArrest: number;
    heartFailure: number;
    respiratoryFailure: number;
    alzheimer: number;
    dementia: number;
    sleepDisorder: number;
    fall: number;
    pressureUlcer: number;
    stroke: number;
  };
  shap: { feature: string; contribution: number; direction: "positive" | "negative" }[];
  recommendedActions: string[];
  timeToCritical: number;
}

const predictions: Prediction[] = [
  {
    patientId: "P104",
    patientName: "Robert Williams",
    overallRisk: 94,
    risks: { cardiacArrest: 82, heartFailure: 76, respiratoryFailure: 91, alzheimer: 12, dementia: 8, sleepDisorder: 45, fall: 23, pressureUlcer: 34, stroke: 56 },
    shap: [
      { feature: "Heart Rate Variability", contribution: 31, direction: "positive" },
      { feature: "Blood Pressure", contribution: 24, direction: "positive" },
      { feature: "Respiratory Pattern", contribution: 18, direction: "positive" },
      { feature: "Sleep Quality", contribution: 11, direction: "positive" },
      { feature: "Age", contribution: 9, direction: "positive" },
      { feature: "Mobility", contribution: -3, direction: "negative" },
    ],
    recommendedActions: ["Immediate ECG", "Cardiology Review", "Continuous Monitoring", "Prepare ICU Transfer"],
    timeToCritical: 12,
  },
  {
    patientId: "P089",
    patientName: "Margaret Chen",
    overallRisk: 87,
    risks: { cardiacArrest: 72, heartFailure: 68, respiratoryFailure: 34, alzheimer: 15, dementia: 10, sleepDisorder: 28, fall: 19, pressureUlcer: 22, stroke: 61 },
    shap: [
      { feature: "Blood Pressure Sustained", contribution: 28, direction: "positive" },
      { feature: "Heart Rate Variability", contribution: 22, direction: "positive" },
      { feature: "Age", contribution: 15, direction: "positive" },
      { feature: "Stroke History", contribution: 14, direction: "positive" },
      { feature: "Sleep Quality", contribution: 8, direction: "positive" },
    ],
    recommendedActions: ["Administer Antihypertensive", "Continuous ECG Monitoring", "Evaluate Hypertensive Emergency"],
    timeToCritical: 24,
  },
  {
    patientId: "P205",
    patientName: "Lisa Anderson",
    overallRisk: 91,
    risks: { cardiacArrest: 45, heartFailure: 38, respiratoryFailure: 89, alzheimer: 5, dementia: 3, sleepDisorder: 62, fall: 15, pressureUlcer: 12, stroke: 22 },
    shap: [
      { feature: "Respiratory Rate", contribution: 35, direction: "positive" },
      { feature: "SpO2 Decline", contribution: 28, direction: "positive" },
      { feature: "Temperature", contribution: 12, direction: "positive" },
      { feature: "Age", contribution: 8, direction: "positive" },
    ],
    recommendedActions: ["Immediate Respiratory Assessment", "Supplemental O2", "ABG Test", "Notify Attending Physician"],
    timeToCritical: 8,
  },
];

const riskLabels: Record<string, { label: string; icon: any; color: string }> = {
  cardiacArrest: { label: "Cardiac Arrest", icon: Heart, color: "#DC2626" },
  heartFailure: { label: "Heart Failure", icon: Heart, color: "#EF4444" },
  respiratoryFailure: { label: "Respiratory Failure", icon: Wind, color: "#0EA5E9" },
  alzheimer: { label: "Alzheimer's", icon: BrainIcon, color: "#7C3AED" },
  dementia: { label: "Dementia", icon: BrainIcon, color: "#8B5CF6" },
  sleepDisorder: { label: "Sleep Disorder", icon: Moon, color: "#F59E0B" },
  fall: { label: "Fall Risk", icon: Footprints, color: "#14B8A6" },
  pressureUlcer: { label: "Pressure Ulcer", icon: Bed, color: "#F97316" },
  stroke: { label: "Stroke", icon: Brain, color: "#DC2626" },
};

export default function AIPredictionsPage() {
  const { user } = useAuthStore();
  const [selected, setSelected] = useState<Prediction | null>(predictions[0]);
  const [showExplain, setShowExplain] = useState(false);

  const visiblePredictions = user?.role === "doctor" && user?.specialization
    ? predictions.filter((p) => {
        const spec = user.specialization;
        if (spec === "cardiologist") return p.risks.cardiacArrest > 50 || p.risks.heartFailure > 50 || p.risks.stroke > 50;
        if (spec === "neurologist") return p.risks.alzheimer > 20 || p.risks.dementia > 20 || p.risks.stroke > 40;
        if (spec === "pulmonologist") return p.risks.respiratoryFailure > 50;
        return true;
      })
    : predictions;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary uppercase tracking-widest">AI Engine</span>
          </div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">AI Predictions</h1>
          <p className="text-sm text-muted mt-1">Multi-model ensemble predictions with SHAP explainability</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Prediction List */}
        <div className="space-y-3">
          {visiblePredictions.map((pred, i) => (
            <motion.button key={pred.patientId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              onClick={() => { setSelected(pred); setShowExplain(false); }}
              className={`w-full text-left glass-frosted p-5 rounded-2xl shadow-soft border transition-all ${selected?.patientId === pred.patientId ? "border-primary/50 bg-primary/5" : "border-white/60 hover:shadow-card-hover"}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black ${pred.overallRisk >= 90 ? "bg-gradient-to-br from-critical to-red-600" : pred.overallRisk >= 70 ? "bg-gradient-to-br from-warning to-orange-500" : "bg-gradient-to-br from-success to-emerald-500"}`}>
                    {pred.patientId}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-foreground">{pred.patientName}</div>
                    <div className="text-[10px] text-muted">{pred.timeToCritical} min to critical</div>
                  </div>
                </div>
                <div className={`text-2xl font-black ${pred.overallRisk >= 90 ? "text-critical" : pred.overallRisk >= 70 ? "text-warning" : "text-success"}`}>{pred.overallRisk}%</div>
              </div>
              <div className="flex items-center gap-2 mt-2">
                {Object.entries(pred.risks)
                  .filter(([, v]) => v > 50)
                  .slice(0, 3)
                  .map(([k, v]) => {
                    const rl = riskLabels[k];
                    return (
                      <span key={k} className="px-2 py-1 bg-background-soft rounded-lg text-[10px] font-bold text-muted flex items-center gap-1">
                        <rl.icon className="w-3 h-3" style={{ color: rl.color }} />
                        {rl.label}: {v}%
                      </span>
                    );
                  })}
              </div>
            </motion.button>
          ))}
        </div>

        {/* Selected Prediction Detail */}
        <div className="xl:col-span-2 space-y-6">
          {selected && (
            <>
              {/* Risk Breakdown */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-foreground">Risk Breakdown</h3>
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${selected.overallRisk >= 90 ? "bg-critical/10 text-critical" : "bg-warning/10 text-warning"}`}>
                    Overall: {selected.overallRisk}%
                  </span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {Object.entries(selected.risks).map(([key, value]) => {
                    const rl = riskLabels[key];
                    return (
                      <div key={key} className="p-3 bg-background-soft rounded-2xl">
                        <div className="flex items-center gap-2 mb-2">
                          <rl.icon className="w-4 h-4" style={{ color: rl.color }} />
                          <span className="text-[10px] text-muted font-bold uppercase tracking-wider">{rl.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-border-light rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1, delay: 0.2 }}
                              className="h-full rounded-full" style={{ backgroundColor: rl.color }} />
                          </div>
                          <span className="text-xs font-black text-foreground">{value}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>

              {/* SHAP Explanation */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
                <button onClick={() => setShowExplain(!showExplain)} className="w-full flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-accent" />
                    <h3 className="font-bold text-foreground">Explainable AI</h3>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-muted transition-transform ${showExplain ? "rotate-90" : ""}`} />
                </button>
                <AnimatePresence>
                  {showExplain && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="mt-4 space-y-3">
                        <p className="text-sm text-muted">Why this prediction occurred - contributing factors ranked by importance:</p>
                        {selected.shap.map((item, i) => (
                          <div key={i} className="flex items-center gap-3">
                            <div className="w-24 text-xs text-muted font-medium">{item.feature}</div>
                            <div className="flex-1 h-3 bg-border-light rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${Math.abs(item.contribution)}%` }} transition={{ duration: 0.8, delay: i * 0.1 }}
                                className={`h-full rounded-full ${item.direction === "positive" ? "bg-critical" : "bg-success"}`} />
                            </div>
                            <div className={`text-xs font-black ${item.direction === "positive" ? "text-critical" : "text-success"}`}>
                              {item.direction === "positive" ? "+" : ""}{item.contribution}%
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 pt-4 border-t border-border-light/30">
                        <p className="text-xs text-muted font-bold uppercase tracking-wider mb-2">Recommended Actions</p>
                        <div className="flex flex-wrap gap-2">
                          {selected.recommendedActions.map((action) => (
                            <span key={action} className="px-3 py-1.5 bg-primary/10 text-primary text-xs font-bold rounded-full">{action}</span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
