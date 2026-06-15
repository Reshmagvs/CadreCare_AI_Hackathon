"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { Mail, Lock, User, Building2, Briefcase, ChevronRight, Check, Stethoscope, Shield, Activity, ArrowLeft, Sparkles } from "lucide-react";
import ECGBackground from "@/components/three/ECGBackground";
import MedicalLogo from "@/components/MedicalLogo";

const steps = [
  { id: "personal", label: "Personal", icon: User },
  { id: "hospital", label: "Hospital", icon: Building2 },
  { id: "role", label: "Role", icon: Briefcase },
  { id: "confirm", label: "Confirm", icon: Check },
];

export default function SignUpPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!formRef.current) return;
    const elements = formRef.current.querySelectorAll(".form-reveal");
    gsap.fromTo(elements, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" });
  }, [currentStep]);

  const nextStep = () => { if (currentStep < steps.length - 1) { setDirection(1); setCurrentStep((p) => p + 1); } };
  const prevStep = () => { if (currentStep > 0) { setDirection(-1); setCurrentStep((p) => p - 1); } };

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-[#FAFCFE] to-[#F0FDF4]">
      <div className="absolute top-0 left-0 w-full h-full">
        <ECGBackground color="#DC2626" speed={0.8} amplitude={40} opacity={0.05} />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-white/60" />
      </div>
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[150px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/5 rounded-full blur-[150px]" />
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, rgba(14,165,233,0.3) 1px, transparent 0)", backgroundSize: "40px 40px" }} />

      <div className="relative z-10 w-full max-w-lg mx-auto px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="glass-frosted p-8 md:p-10 rounded-3xl shadow-2xl border border-white/40 backdrop-blur-2xl">
          <div className="text-center mb-8">
            <MedicalLogo showText={false} size={48} className="mx-auto mb-4" />
            <h1 className="text-2xl font-black text-foreground tracking-tight">Join Cadre Care</h1>
            <p className="text-sm text-muted mt-2">Create your command center account</p>
          </div>

          <div className="flex items-center gap-2 mb-8">
            {steps.map((step, i) => (
              <div key={step.id} className="flex-1 flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ${i <= currentStep ? "bg-gradient-to-br from-primary to-secondary shadow-glow" : "bg-background-soft"}`}>
                  {i < currentStep ? <Check className="w-4 h-4 text-white" /> : <step.icon className={`w-4 h-4 ${i === currentStep ? "text-white" : "text-muted"}`} />}
                </div>
                {i < steps.length - 1 && <div className={`flex-1 h-1 rounded-full transition-all duration-500 ${i < currentStep ? "bg-gradient-to-r from-primary to-secondary" : "bg-background-soft"}`} />}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div key={currentStep} custom={direction} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.35, ease: "easeOut" }}>
              <div ref={formRef}>
                {currentStep === 0 && (
                  <div className="space-y-5">
                    <div className="form-reveal"><label className="block text-sm font-semibold text-foreground mb-2">Full Name</label><div className="relative"><User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" /><input className="premium-input pl-11" placeholder="Dr. Sarah Chen" /></div></div>
                    <div className="form-reveal"><label className="block text-sm font-semibold text-foreground mb-2">Email</label><div className="relative"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" /><input className="premium-input pl-11" placeholder="sarah@hospital.com" type="email" /></div></div>
                    <div className="form-reveal"><label className="block text-sm font-semibold text-foreground mb-2">Password</label><div className="relative"><Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" /><input className="premium-input pl-11" placeholder="Create a strong password" type="password" /></div></div>
                  </div>
                )}
                {currentStep === 1 && (
                  <div className="space-y-5">
                    <div className="form-reveal"><label className="block text-sm font-semibold text-foreground mb-2">Hospital Name</label><div className="relative"><Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" /><input className="premium-input pl-11" placeholder="City General Hospital" /></div></div>
                    <div className="form-reveal"><label className="block text-sm font-semibold text-foreground mb-2">Department</label><div className="relative"><Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" /><select className="premium-input pl-11 appearance-none"><option>Emergency Medicine</option><option>Intensive Care Unit</option><option>Cardiology</option><option>General Medicine</option><option>Surgery</option></select></div></div>
                    <div className="form-reveal"><label className="block text-sm font-semibold text-foreground mb-2">License ID</label><div className="relative"><Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" /><input className="premium-input pl-11" placeholder="Medical license number" /></div></div>
                  </div>
                )}
                {currentStep === 2 && (
                  <div className="space-y-4">
                    {[{ role: "Attending Physician", desc: "Full access to all patients and AI predictions", icon: Stethoscope }, { role: "Resident Doctor", desc: "Patient monitoring and alert management", icon: Activity }, { role: "Nurse Practitioner", desc: "Vital monitoring and care coordination", icon: Activity }, { role: "Hospital Admin", desc: "System configuration and analytics", icon: Shield }].map((item) => (
                      <label key={item.role} className="form-reveal flex items-start gap-4 p-4 bg-background-soft rounded-2xl cursor-pointer hover:bg-white transition-all group">
                        <input type="radio" name="role" className="mt-1 w-4 h-4 accent-primary" />
                        <div className="flex-1"><div className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{item.role}</div><div className="text-xs text-muted mt-0.5">{item.desc}</div></div>
                        <item.icon className="w-5 h-5 text-muted-light group-hover:text-primary transition-colors" />
                      </label>
                    ))}
                  </div>
                )}
                {currentStep === 3 && (
                  <div className="text-center space-y-6">
                    <div className="form-reveal w-20 h-20 rounded-3xl bg-gradient-to-br from-success to-emerald-500 flex items-center justify-center mx-auto shadow-glow"><Sparkles className="w-10 h-10 text-white" /></div>
                    <div className="form-reveal"><h3 className="text-xl font-bold text-foreground mb-2">Almost There</h3><p className="text-sm text-muted">Review your information and create your account to access the Cadre Care Command Center.</p></div>
                    <div className="form-reveal space-y-3 text-left p-5 bg-background-soft rounded-2xl">
                      <div className="flex justify-between text-sm"><span className="text-muted">Name</span><span className="font-bold text-foreground">Dr. Sarah Chen</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted">Hospital</span><span className="font-bold text-foreground">City General Hospital</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted">Department</span><span className="font-bold text-foreground">Emergency Medicine</span></div>
                      <div className="flex justify-between text-sm"><span className="text-muted">Role</span><span className="font-bold text-foreground">Attending Physician</span></div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between mt-8">
            {currentStep > 0 ? (
              <button onClick={prevStep} className="flex items-center gap-2 text-sm font-bold text-muted hover:text-foreground transition-colors"><ArrowLeft className="w-4 h-4" />Back</button>
            ) : (<div />)}
            {currentStep < steps.length - 1 ? (
              <button onClick={nextStep} className="btn-primary text-sm py-3 px-6">Continue<ChevronRight className="w-4 h-4" /></button>
            ) : (
              <button className="btn-primary text-sm py-3 px-6 shadow-glow"><Activity className="w-4 h-4" />Create Account</button>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-border-light/30 text-center">
            <p className="text-sm text-muted">Already have access? <Link href="/auth/signin" className="text-primary font-bold hover:underline">Sign In</Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
