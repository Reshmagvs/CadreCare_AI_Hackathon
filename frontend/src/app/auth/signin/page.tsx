"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import gsap from "gsap";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Activity, Shield, Clock, AlertCircle } from "lucide-react";
import ECGBackground from "@/components/three/ECGBackground";
import MedicalLogo from "@/components/MedicalLogo";
import { useAuthStore } from "@/stores/authStore";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function SignInPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!formRef.current) return;
    const elements = formRef.current.querySelectorAll(".form-reveal");
    gsap.fromTo(elements, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", delay: 0.4 });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || "Invalid credentials");
        return;
      }
      setAuth(data.user, data.access_token);
      router.push("/dashboard");
    } catch {
      setError("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setAuth(
      {
        id: "demo-admin",
        email: "admin@cadrecare.com",
        first_name: "Admin",
        last_name: "User",
        role: "admin",
        is_active: true,
        created_at: new Date().toISOString(),
      },
      "demo-token"
    );
    router.push("/dashboard");
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-[#FAFCFE] to-[#F0FDF4]">
      <div className="absolute top-0 left-0 w-full h-full">
        <ECGBackground color="#DC2626" speed={1} amplitude={50} opacity={0.06} />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-white/60" />
      </div>
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[150px]" />
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(14,165,233,0.3) 1px, transparent 0)", backgroundSize: "40px 40px" }} />

      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        <motion.div ref={formRef} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: "easeOut" }} className="glass-frosted p-8 md:p-10 rounded-3xl shadow-2xl border border-white/40 backdrop-blur-2xl">
          <div className="form-reveal text-center mb-8">
            <MedicalLogo showText={false} size={48} className="mx-auto mb-4" />
            <h1 className="text-2xl font-black text-foreground tracking-tight">Command Center Access</h1>
            <p className="text-sm text-muted mt-2">Enter your credentials to access patient intelligence</p>
          </div>

          <div className="form-reveal grid grid-cols-3 gap-3 mb-8">
            {[
              { icon: Activity, label: "Live", value: "Active", color: "text-success" },
              { icon: Shield, label: "Secure", value: "256-bit", color: "text-primary" },
              { icon: Clock, label: "Uptime", value: "99.9%", color: "text-warning" },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-3 bg-white/50 rounded-2xl">
                <stat.icon className={`w-4 h-4 ${stat.color} mx-auto mb-1`} />
                <div className="text-[10px] text-muted font-bold uppercase tracking-wider">{stat.label}</div>
                <div className="text-xs font-bold text-foreground">{stat.value}</div>
              </div>
            ))}
          </div>

          {error && (
            <div className="form-reveal mb-4 p-3 bg-critical/10 text-critical text-sm font-medium rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />{error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="form-reveal">
              <label className="block text-sm font-semibold text-foreground mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="premium-input pl-11" placeholder="doctor@hospital.com" required />
              </div>
            </div>
            <div className="form-reveal">
              <label className="block text-sm font-semibold text-foreground mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="premium-input pl-11 pr-11" placeholder="Enter your password" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-light hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="form-reveal flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded-lg border-border text-primary accent-primary" />
                <span className="text-sm text-muted">Remember me</span>
              </label>
              <Link href="/auth/forgot-password" className="text-sm text-primary font-bold hover:underline">Forgot Password?</Link>
            </div>
            <button type="submit" disabled={loading} className="form-reveal w-full btn-primary py-4 text-base shadow-glow disabled:opacity-50 disabled:cursor-not-allowed">
              <Activity className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Authenticating..." : "Access Command Center"}
            </button>
            <button type="button" onClick={handleDemoLogin} className="form-reveal w-full btn-secondary py-3 text-sm">
              <Shield className="w-4 h-4" />
              Demo Login (No Credentials Needed)
            </button>
          </form>

          <div className="form-reveal mt-6 pt-6 border-t border-border-light/30 text-center">
            <p className="text-sm text-muted">New to Cadre Care? <Link href="/auth/signup" className="text-primary font-bold hover:underline inline-flex items-center gap-1">Create Account<ArrowRight className="w-3 h-3" /></Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
