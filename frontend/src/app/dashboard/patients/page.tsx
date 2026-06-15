"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, Plus, Search, Upload, Download, Edit, Trash2, ShieldAlert,
  ChevronRight, X, Activity, AlertTriangle, Stethoscope, FileSpreadsheet,
  Watch, Gauge, Wind, Thermometer,
} from "lucide-react";

interface Patient {
  id: string;
  patient_id: string;
  name: string;
  age: number;
  gender: string;
  ward: string;
  room: string;
  bed: string;
  status: string;
  assignedDoctor: string;
  assignedNurse: string;
  risk: "critical" | "high" | "moderate" | "low";
  riskScore: number;
  specialization_tags: string;
  vitals: {
    heartRate: number;
    bp: string;
    spo2: number;
    temp: number;
    rr: number;
  };
}

const initialPatients: Patient[] = [
  { id: "1", patient_id: "P104", name: "Robert Williams", age: 67, gender: "Male", ward: "ICU", room: "ICU-3", bed: "12", status: "Critical", assignedDoctor: "Dr. Michael Heart", assignedNurse: "Sarah Nurse", risk: "critical", riskScore: 94, specialization_tags: "cardiologist,pulmonologist", vitals: { heartRate: 142, bp: "165/110", spo2: 84, temp: 39.2, rr: 32 } },
  { id: "2", patient_id: "P089", name: "Margaret Chen", age: 72, gender: "Female", ward: "ICU", room: "ICU-2", bed: "8", status: "Stable", assignedDoctor: "Dr. Michael Heart", assignedNurse: "Sarah Nurse", risk: "high", riskScore: 87, specialization_tags: "cardiologist", vitals: { heartRate: 112, bp: "185/110", spo2: 96, temp: 37.1, rr: 18 } },
  { id: "3", patient_id: "P112", name: "James Peterson", age: 58, gender: "Male", ward: "GW-B", room: "GW-B", bed: "24", status: "Monitoring", assignedDoctor: "Dr. David General", assignedNurse: "Sarah Nurse", risk: "high", riskScore: 82, specialization_tags: "cardiologist", vitals: { heartRate: 98, bp: "145/95", spo2: 94, temp: 37.8, rr: 22 } },
  { id: "4", patient_id: "P205", name: "Lisa Anderson", age: 45, gender: "Female", ward: "ICU", room: "ICU-1", bed: "5", status: "Critical", assignedDoctor: "Dr. James Lung", assignedNurse: "Sarah Nurse", risk: "critical", riskScore: 91, specialization_tags: "pulmonologist", vitals: { heartRate: 135, bp: "85/55", spo2: 86, temp: 38.8, rr: 28 } },
  { id: "5", patient_id: "P078", name: "David Kim", age: 81, gender: "Male", ward: "GW-A", room: "GW-A", bed: "17", status: "Stable", assignedDoctor: "Dr. Emma Neuro", assignedNurse: "Sarah Nurse", risk: "moderate", riskScore: 64, specialization_tags: "neurologist", vitals: { heartRate: 76, bp: "128/82", spo2: 97, temp: 36.9, rr: 16 } },
  { id: "6", patient_id: "P301", name: "Sarah Johnson", age: 34, gender: "Female", ward: "GW-A", room: "GW-A", bed: "3", status: "Stable", assignedDoctor: "Dr. David General", assignedNurse: "Sarah Nurse", risk: "low", riskScore: 32, specialization_tags: "", vitals: { heartRate: 72, bp: "118/78", spo2: 98, temp: 36.8, rr: 14 } },
  { id: "7", patient_id: "P156", name: "Thomas Brown", age: 69, gender: "Male", ward: "ICU", room: "ICU-3", bed: "9", status: "Critical", assignedDoctor: "Dr. Michael Heart", assignedNurse: "Sarah Nurse", risk: "critical", riskScore: 96, specialization_tags: "cardiologist,pulmonologist", vitals: { heartRate: 158, bp: "195/125", spo2: 89, temp: 38.5, rr: 30 } },
];

const riskColors = {
  critical: { bg: "bg-critical/10", text: "text-critical", badge: "bg-critical text-white" },
  high: { bg: "bg-warning/10", text: "text-warning", badge: "bg-warning text-white" },
  moderate: { bg: "bg-accent/10", text: "text-accent", badge: "bg-accent text-white" },
  low: { bg: "bg-success/10", text: "text-success", badge: "bg-success text-white" },
};

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [expandedPatient, setExpandedPatient] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.patient_id.toLowerCase().includes(search.toLowerCase()) ||
    p.ward.toLowerCase().includes(search.toLowerCase())
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split("\n").slice(1).filter((l) => l.trim());
      const newPatients: Patient[] = lines.map((line, i) => {
        const cols = line.split(",");
        return {
          id: `csv-${Date.now()}-${i}`,
          patient_id: cols[0] || `CSV-${i + 1}`,
          name: cols[1] || "Unknown",
          age: parseInt(cols[2]) || 0,
          gender: cols[3] || "Unknown",
          ward: cols[4] || "Unassigned",
          room: cols[5] || "",
          bed: cols[6] || "",
          status: cols[7] || "Admitted",
          assignedDoctor: cols[8] || "Unassigned",
          assignedNurse: cols[9] || "Unassigned",
          risk: (cols[10] as any) || "low",
          riskScore: parseInt(cols[11]) || 50,
          specialization_tags: cols[12] || "",
          vitals: { heartRate: 72, bp: "120/80", spo2: 98, temp: 36.8, rr: 16 },
        };
      });
      setPatients((prev) => [...prev, ...newPatients]);
    };
    reader.readAsText(file);
  };

  const deletePatient = (id: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">Patient Management</h1>
          <p className="text-sm text-muted mt-1">Manage patients, upload CSV, and view risk assessments</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => fileInputRef.current?.click()} className="btn-secondary text-sm py-2.5 px-4">
            <Upload className="w-4 h-4" />
            Upload CSV
          </button>
          <input ref={fileInputRef} type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
          <button onClick={() => setShowAdd(true)} className="btn-primary text-sm py-2.5 px-4">
            <Plus className="w-4 h-4" />
            Add Patient
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-frosted rounded-2xl p-4 shadow-soft border border-white/60">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="premium-input pl-11 w-full md:w-96" placeholder="Search by name, ID, or ward..." />
        </div>
      </div>

      {/* Patient Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filtered.map((patient, i) => (
          <motion.div key={patient.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass-frosted rounded-2xl p-5 shadow-soft border border-white/60 hover:shadow-card-hover transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black ${riskColors[patient.risk].badge}`}>
                  {patient.patient_id}
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">{patient.name}</div>
                  <div className="text-[10px] text-muted">{patient.age} yrs / {patient.gender} / {patient.ward}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${riskColors[patient.risk].bg} ${riskColors[patient.risk].text}`}>
                  Risk: {patient.riskScore}
                </span>
                <button onClick={() => deletePatient(patient.id)} className="p-1.5 hover:bg-critical/10 rounded-lg transition-colors">
                  <Trash2 className="w-4 h-4 text-critical" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="text-xs text-muted">Room: <span className="text-foreground font-medium">{patient.room}</span></div>
              <div className="text-xs text-muted">Bed: <span className="text-foreground font-medium">{patient.bed}</span></div>
              <div className="text-xs text-muted">Doctor: <span className="text-foreground font-medium">{patient.assignedDoctor}</span></div>
              <div className="text-xs text-muted">Nurse: <span className="text-foreground font-medium">{patient.assignedNurse}</span></div>
            </div>

            {/* Quick Vitals */}
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1 px-2 py-1 bg-background-soft rounded-lg">
                <Activity className="w-3 h-3 text-critical" />
                <span className="text-[10px] font-bold text-foreground">{patient.vitals.heartRate} bpm</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-background-soft rounded-lg">
                <Gauge className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-bold text-foreground">{patient.vitals.bp}</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-background-soft rounded-lg">
                <Wind className="w-3 h-3 text-secondary" />
                <span className="text-[10px] font-bold text-foreground">{patient.vitals.spo2}%</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-1 bg-background-soft rounded-lg">
                <Thermometer className="w-3 h-3 text-warning" />
                <span className="text-[10px] font-bold text-foreground">{patient.vitals.temp}C</span>
              </div>
            </div>

            <button onClick={() => setExpandedPatient(expandedPatient === patient.id ? null : patient.id)}
              className="w-full py-2 bg-background-soft rounded-xl text-xs font-bold text-muted hover:text-primary transition-colors flex items-center justify-center gap-1">
              {expandedPatient === patient.id ? "Hide Details" : "View Details"}
              <ChevronRight className={`w-3 h-3 transition-transform ${expandedPatient === patient.id ? "rotate-90" : ""}`} />
            </button>

            <AnimatePresence>
              {expandedPatient === patient.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="mt-3 pt-3 border-t border-border-light/30 space-y-2">
                    <div className="text-xs text-muted">Specializations: <span className="text-foreground font-medium">{patient.specialization_tags || "General"}</span></div>
                    <div className="text-xs text-muted">Status: <span className="text-foreground font-medium">{patient.status}</span></div>
                    <div className="text-xs text-muted">Respiratory Rate: <span className="text-foreground font-medium">{patient.vitals.rr}/min</span></div>
                    <div className="flex items-center gap-2 mt-2">
                      <button className="flex-1 py-2 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-xl shadow-glow">View Profile</button>
                      <button className="flex-1 py-2 bg-background-soft text-foreground text-xs font-bold rounded-xl hover:bg-white transition-colors">Assign</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Add Patient Modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="glass-frosted p-8 rounded-3xl shadow-2xl border border-white/60 w-full max-w-lg">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-foreground">Add New Patient</h2>
                <button onClick={() => setShowAdd(false)} className="p-2 hover:bg-background-soft rounded-xl transition-colors">
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>
              <div className="space-y-4">
                {["Patient ID", "Full Name", "Age", "Gender", "Ward", "Room", "Bed Number"].map((field) => (
                  <div key={field}>
                    <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">{field}</label>
                    <input className="premium-input w-full" placeholder={`Enter ${field.toLowerCase()}`} />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-bold text-muted uppercase tracking-wider mb-1.5">Medical History</label>
                  <textarea className="premium-input w-full min-h-[80px] resize-none" placeholder="Enter medical history..." />
                </div>
                <button onClick={() => setShowAdd(false)} className="w-full btn-primary py-3 shadow-glow">
                  <Plus className="w-4 h-4" />
                  Add Patient
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
