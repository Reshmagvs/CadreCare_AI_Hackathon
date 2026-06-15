"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, UserPlus, Trash2, Edit, Mail, RefreshCw } from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

const demoUsers = [
  { id: "1", name: "Admin User", email: "admin@cadrecare.com", role: "Admin", department: "IT", status: "Active" },
  { id: "2", name: "IT Operations", email: "it@cadrecare.com", role: "IT Team", department: "IT", status: "Active" },
  { id: "3", name: "Sarah Nurse", email: "nurse@cadrecare.com", role: "Nurse", department: "Emergency", status: "Active" },
  { id: "4", name: "Dr. Michael Heart", email: "cardio@cadrecare.com", role: "Doctor", specialization: "Cardiologist", department: "Cardiology", status: "Active" },
  { id: "5", name: "Dr. Emma Neuro", email: "neuro@cadrecare.com", role: "Doctor", specialization: "Neurologist", department: "Neurology", status: "Active" },
  { id: "6", name: "Dr. James Lung", email: "pulmo@cadrecare.com", role: "Doctor", specialization: "Pulmonologist", department: "Pulmonology", status: "Active" },
  { id: "7", name: "Dr. David General", email: "doctor@cadrecare.com", role: "Doctor", specialization: "General Physician", department: "General Medicine", status: "Active" },
];

export default function UsersPage() {
  const { user } = useAuthStore();
  const [users] = useState(demoUsers);

  if (user?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Shield className="w-12 h-12 text-muted-light mb-4" />
        <h2 className="text-xl font-bold text-foreground">Access Denied</h2>
        <p className="text-sm text-muted mt-2">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground tracking-tight">User Management</h1>
          <p className="text-sm text-muted mt-1">Manage hospital staff accounts and permissions</p>
        </div>
        <button className="btn-primary text-sm py-2.5 px-5">
          <UserPlus className="w-4 h-4" />
          Create User
        </button>
      </div>

      <div className="glass-frosted rounded-3xl shadow-soft border border-white/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border-light/30">
                <th className="text-left text-xs font-bold text-muted uppercase tracking-wider px-6 py-4">Name</th>
                <th className="text-left text-xs font-bold text-muted uppercase tracking-wider px-6 py-4">Email</th>
                <th className="text-left text-xs font-bold text-muted uppercase tracking-wider px-6 py-4">Role</th>
                <th className="text-left text-xs font-bold text-muted uppercase tracking-wider px-6 py-4">Department</th>
                <th className="text-left text-xs font-bold text-muted uppercase tracking-wider px-6 py-4">Status</th>
                <th className="text-right text-xs font-bold text-muted uppercase tracking-wider px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <motion.tr key={u.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="border-b border-border-light/20 hover:bg-white/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-xs font-black">
                        {u.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-sm font-bold text-foreground">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-wider rounded-full">
                      {u.specialization || u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-muted">{u.department}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 bg-success/10 text-success text-[10px] font-black uppercase tracking-wider rounded-full">
                      {u.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-primary/10 rounded-lg transition-colors"><Edit className="w-4 h-4 text-primary" /></button>
                      <button className="p-2 hover:bg-warning/10 rounded-lg transition-colors"><RefreshCw className="w-4 h-4 text-warning" /></button>
                      <button className="p-2 hover:bg-critical/10 rounded-lg transition-colors"><Trash2 className="w-4 h-4 text-critical" /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
