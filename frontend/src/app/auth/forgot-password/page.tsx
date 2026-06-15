"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import { Mail, ArrowLeft, Shield, Clock, Activity, Check } from "lucide-react";
import ECGBackground from "@/components/three/ECGBackground";
import MedicalLogo from "@/components/MedicalLogo";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!formRef.current) return;
    const elements = formRef.current.querySelectorAll(".form-reveal");
    gsap.fromTo(elements, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", delay: 0.4 });
  }, [sent]);

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); setSent(true); };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-[#FAFCFE] to-[#F0FDF4]">
      <div className="absolute top-0 left-0 w-full h-full">
        <ECGBackground color="#DC2626" speed={0.8} amplitude={40} opacity={0.05} />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-white/60" />
      </div>
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[150px]" />
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(14,165,233,0.3) 1px, transparent 0)", backgroundSize: "40px 40px" }} />

      <div className="relative z-10 w-full max-w-md mx-auto px-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="glass-frosted p-8 md:p-10 rounded-3xl shadow-2xl border border-white/40 backdrop-blur-2xl">
          {!sent ? (
            <>
              <div className="form-reveal text-center mb-8">
                <MedicalLogo showText={false} size={48} className="mx-auto mb-4" />
                <h1 className="text-2xl font-black text-foreground tracking-tight">Reset Access</h1>
                <p className="text-sm text-muted mt-2">Enter your email to receive a secure recovery link</p>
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

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="form-reveal">
                  <label className="block text-sm font-semibold text-foreground mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="premium-input pl-11" placeholder="doctor@hospital.com" required />
                  </div>
                </div>
                <button type="submit" className="form-reveal w-full btn-primary py-4 text-base shadow-glow">
                  <Shield className="w-5 h-5" />
                  Send Recovery Link
                </button>
              </form>
            </>
          ) : (
            <div ref={formRef} className="text-center space-y-6">
              <div className="form-reveal w-20 h-20 rounded-3xl bg-gradient-to-br from-success to-emerald-500 flex items-center justify-center mx-auto shadow-glow">
                <Check className="w-10 h-10 text-white" />
              </div>
              <div className="form-reveal">
                <h3 className="text-xl font-bold text-foreground mb-2">Check Your Email</h3>
                <p className="text-sm text-muted">We have sent a secure recovery link to your email address. Please check your inbox.</p>
              </div>
              <div className="form-reveal p-4 bg-success/10 rounded-2xl">
                <p className="text-sm text-success font-medium">{email}</p>
              </div>
            </div>
          )}

          <div className="mt-8 pt-6 border-t border-border-light/30 text-center">
            <Link href="/auth/signin" className="inline-flex items-center gap-2 text-sm text-primary font-bold hover:underline">
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
