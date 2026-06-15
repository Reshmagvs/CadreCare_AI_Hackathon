"use client";

import { motion } from "framer-motion";
import { Server, Wifi, AlertTriangle, CheckCircle, Activity, Cpu, Database } from "lucide-react";

const systems = [
  { name: "Patient Monitoring Sensors", status: "online", uptime: "99.9%", devices: 142, icon: Activity },
  { name: "Database Cluster", status: "online", uptime: "99.99%", devices: 3, icon: Database },
  { name: "AI Prediction Engine", status: "online", uptime: "99.8%", devices: 8, icon: Cpu },
  { name: "Network Gateway", status: "warning", uptime: "98.5%", devices: 4, icon: Wifi },
  { name: "Alert Dispatch Service", status: "online", uptime: "99.9%", devices: 2, icon: Server },
];

const alerts = [
  { id: 1, system: "Network Gateway", message: "Intermittent latency spikes in Ward B", severity: "warning", time: "15 min ago" },
  { id: 2, system: "Patient Monitoring", message: "Sensor P-089 offline for 3 minutes", severity: "high", time: "32 min ago" },
];

export default function InfrastructurePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-foreground tracking-tight">IT Operations Center</h1>
        <p className="text-sm text-muted mt-1">System health, sensor status, and infrastructure monitoring</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: "Total Devices", value: "163", icon: Server },
          { label: "Online", value: "161", icon: CheckCircle },
          { label: "Alerts", value: "2", icon: AlertTriangle },
        ].map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="glass-frosted p-5 rounded-2xl shadow-soft border border-white/60">
            <div className="text-xs text-muted font-bold uppercase tracking-wider mb-2">{stat.label}</div>
            <div className="text-3xl font-black text-foreground">{stat.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
        <h3 className="font-bold text-foreground mb-4">System Status</h3>
        <div className="space-y-3">
          {systems.map((sys, i) => (
            <motion.div key={sys.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-4 bg-background-soft rounded-2xl">
              <div className="flex items-center gap-3">
                <sys.icon className="w-5 h-5 text-muted" />
                <div>
                  <div className="text-sm font-bold text-foreground">{sys.name}</div>
                  <div className="text-[10px] text-muted">{sys.devices} devices / Uptime {sys.uptime}</div>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${sys.status === "online" ? "bg-success/10 text-success" : "bg-warning/10 text-warning"}`}>
                {sys.status}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
        <h3 className="font-bold text-foreground mb-4">Technical Alerts</h3>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div key={alert.id} className="flex items-start gap-3 p-4 bg-background-soft rounded-2xl">
              <AlertTriangle className={`w-5 h-5 shrink-0 ${alert.severity === "high" ? "text-critical" : "text-warning"}`} />
              <div className="flex-1">
                <div className="text-sm font-bold text-foreground">{alert.system}</div>
                <p className="text-xs text-muted mt-1">{alert.message}</p>
                <div className="text-[10px] text-muted-light mt-1">{alert.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
