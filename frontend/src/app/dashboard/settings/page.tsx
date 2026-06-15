"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  User, Bell, Shield, Palette, Mail, Building2,
  Briefcase, ChevronRight, Sparkles, Save, Key, Eye, Lock,
} from "lucide-react";

export default function SettingsPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pageRef.current) return;
    const cards = pageRef.current.querySelectorAll(".reveal-card");
    gsap.fromTo(cards, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", delay: 0.2 });
  }, []);

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="reveal-card flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-muted" />
            <span className="text-xs font-bold text-muted uppercase tracking-widest">Settings</span>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Preferences</h1>
          <p className="text-sm text-muted mt-1">Manage your account and system preferences</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Profile</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Personal information</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted font-medium mb-2">Full Name</label>
              <input type="text" defaultValue="Dr. Sarah Chen" className="premium-input" />
            </div>
            <div>
              <label className="block text-sm text-muted font-medium mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                <input type="email" defaultValue="sarah.chen@hospital.com" className="premium-input pl-11" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-muted font-medium mb-2">Hospital</label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                <input type="text" defaultValue="City General Hospital" className="premium-input pl-11" />
              </div>
            </div>
            <div>
              <label className="block text-sm text-muted font-medium mb-2">Department</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                <input type="text" defaultValue="Emergency Medicine" className="premium-input pl-11" />
              </div>
            </div>
          </div>
        </div>

        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-warning to-orange-500 flex items-center justify-center shadow-glow">
              <Bell className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Notifications</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Alert preferences</p>
            </div>
          </div>
          <div className="space-y-3">
            {["Critical Alerts", "High Priority", "Medium Priority", "Daily Summary", "System Updates"].map((item) => (
              <label key={item} className="flex items-center justify-between p-4 bg-background-soft rounded-2xl cursor-pointer hover:bg-white transition-colors group">
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{item}</span>
                <input type="checkbox" defaultChecked className="w-5 h-5 rounded-lg border-border text-primary accent-primary" />
              </label>
            ))}
          </div>
        </div>

        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success to-emerald-500 flex items-center justify-center shadow-glow">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Security</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Account protection</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              { label: "Change Password", icon: Key, desc: "Update your password" },
              { label: "Two-Factor Authentication", icon: Lock, desc: "Add extra security" },
              { label: "Audit Log", icon: Eye, desc: "View activity history" },
            ].map((item) => (
              <button key={item.label} className="w-full flex items-center gap-4 p-4 bg-background-soft rounded-2xl hover:bg-white transition-all group text-left">
                <item.icon className="w-5 h-5 text-muted group-hover:text-primary transition-colors" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-foreground">{item.label}</div>
                  <div className="text-xs text-muted">{item.desc}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-light group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </button>
            ))}
          </div>
        </div>

        <div className="reveal-card glass-frosted rounded-3xl p-6 shadow-soft border border-white/60">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-purple-500 flex items-center justify-center shadow-glow">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Appearance</h3>
              <p className="text-[11px] text-muted font-semibold uppercase tracking-wider">Display settings</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-background-soft rounded-2xl">
              <span className="text-sm font-medium text-foreground">Theme</span>
              <span className="text-sm font-bold text-primary">Light</span>
            </div>
            <label className="flex items-center justify-between p-4 bg-background-soft rounded-2xl cursor-pointer hover:bg-white transition-colors">
              <span className="text-sm font-medium text-foreground">Compact Mode</span>
              <input type="checkbox" className="w-5 h-5 rounded-lg border-border text-primary accent-primary" />
            </label>
            <label className="flex items-center justify-between p-4 bg-background-soft rounded-2xl cursor-pointer hover:bg-white transition-colors">
              <span className="text-sm font-medium text-foreground">Show Animations</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded-lg border-border text-primary accent-primary" />
            </label>
          </div>
        </div>
      </div>

      <div className="reveal-card flex justify-end">
        <button className="btn-primary flex items-center gap-2 text-sm py-3 px-8">
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>
    </div>
  );
}
