"use client";

import { motion } from "framer-motion";
import { FileText, Download, ArrowRight, Activity, Shield, Brain } from "lucide-react";

const reports = [
  { title: "Patient Risk Assessment", desc: "Comprehensive risk analysis for all monitored patients", icon: Shield, color: "#0EA5E9" },
  { title: "Department Summary", desc: "Ward-level patient distribution and critical events", icon: Activity, color: "#14B8A6" },
  { title: "Hospital Summary", desc: "System-wide analytics and operational metrics", icon: Brain, color: "#7C3AED" },
  { title: "AI Prediction Report", desc: "Model performance and prediction accuracy metrics", icon: Brain, color: "#DC2626" },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">Reports</h1>
          <p className="text-sm text-muted mt-1">Generate and download hospital intelligence reports</p>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        {reports.map((r, i) => (
          <motion.div key={r.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-frosted p-6 rounded-3xl shadow-soft border border-white/60 hover:shadow-card-hover transition-all">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: `${r.color}15` }}>
              <r.icon className="w-6 h-6" style={{ color: r.color }} />
            </div>
            <h3 className="text-lg font-bold text-foreground mb-2">{r.title}</h3>
            <p className="text-sm text-muted mb-6">{r.desc}</p>
            <button className="btn-primary text-sm py-2.5 px-5 w-full">
              <Download className="w-4 h-4" />
              Download Report
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
