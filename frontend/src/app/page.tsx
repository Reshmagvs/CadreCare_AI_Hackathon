"use client";

import { useEffect, useRef, Suspense, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  Activity, ShieldCheck, Clock, Brain, Stethoscope,
  Users, Zap, ChevronRight, Radio, AlertTriangle, Watch,
  TrendingUp, ArrowRight, Sparkles, Play, Activity as ActivityIcon,
} from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import FBXHeart from "@/components/three/FBXHeart";
import ECGBackground from "@/components/three/ECGBackground";
import MedicalLogo from "@/components/MedicalLogo";

function MedicalCanvasFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 200 200" className="w-80 h-80 animate-pulse" style={{ animationDuration: "3s" }}>
        <defs>
          <radialGradient id="heartGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DC2626" stopOpacity="0.9" />
            <stop offset="70%" stopColor="#B91C1C" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#991111" stopOpacity="0.3" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <path d="M100 170 C 20 100, 0 60, 0 40 C 0 15, 20 0, 45 0 C 70 0, 90 20, 100 35 C 110 20, 130 0, 155 0 C 180 0, 200 15, 200 40 C 200 60, 180 100, 100 170 Z"
          fill="url(#heartGrad)" filter="url(#glow)" stroke="#EF4444" strokeWidth="0.5" />
      </svg>
    </div>
  );
}

function MedicalHeart3D() {
  const [isSlow, setIsSlow] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (hasError || isSlow) return <MedicalCanvasFallback />;

  return (
    <Canvas camera={{ position: [0, 0, 3.5], fov: 45 }} dpr={[1, 1]} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
      <PerformanceMonitor onDecline={() => setIsSlow(true)} flipflops={3} onFallback={() => setIsSlow(true)} />
      <Suspense fallback={null}>
        <FBXHeart />
      </Suspense>
    </Canvas>
  );
}

const floatingStats = [
  { label: "Heart Rate", value: "72", unit: "bpm", icon: ActivityIcon, color: "#DC2626", trend: "+2" },
  { label: "SpO2", value: "98.2", unit: "%", icon: ShieldCheck, color: "#0EA5E9", trend: "stable" },
  { label: "Risk Score", value: "94", unit: "", icon: AlertTriangle, color: "#F59E0B", trend: "critical" },
  { label: "Code Blue Prob", value: "12", unit: "%", icon: Brain, color: "#7C3AED", trend: "-3" },
];

const features = [
  { icon: Brain, title: "AI Code Blue Predictor", description: "Multi-model ensemble predicts critical events 15-30 minutes before they occur with 97.1% accuracy.", color: "#7C3AED", stat: "97.1%", statLabel: "Accuracy" },
  { icon: Watch, title: "Real-Time Vital Streams", description: "Continuous monitoring of heart rate, SpO2, blood pressure, temperature, and respiratory rate.", color: "#0EA5E9", stat: "2,847", statLabel: "Readings/min" },
  { icon: ActivityIcon, title: "Patient Risk Scoring", description: "Dynamic risk assessment using XGBoost, LSTM, and Isolation Forest models with SHAP explainability.", color: "#DC2626", stat: "94", statLabel: "Max Risk Score" },
  { icon: Stethoscope, title: "Clinical Copilot", description: "AI-generated clinical summaries with recommended actions and evidence-based protocols.", color: "#14B8A6", stat: "4", statLabel: "Models Active" },
  { icon: ActivityIcon, title: "Smart Alert System", description: "Intelligent triage with severity-based prioritization, voice summaries, and one-click escalation.", color: "#F59E0B", stat: "18", statLabel: "Active Alerts" },
  { icon: Users, title: "Digital Hospital Twin", description: "Interactive 3D visualization of every ward, room, and patient with live risk indicators.", color: "#22C55E", stat: "142", statLabel: "Patients" },
];

const clinicalOutcomes = [
  { metric: "Code Blue Events Prevented", value: "47", icon: ShieldCheck },
  { metric: "Avg Response Time", value: "4.2s", icon: Clock },
  { metric: "Patient Lives Monitored", value: "1,247", icon: ActivityIcon },
  { metric: "Prediction Accuracy", value: "97.1%", icon: Brain },
];

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (!headlineRef.current) return;
    const words = headlineRef.current.querySelectorAll(".headline-word");
    gsap.fromTo(words, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.2, ease: "power4.out", delay: 0.5 });
  }, []);

  useEffect(() => {
    if (!heroRef.current) return;
    const elements = heroRef.current.querySelectorAll(".hero-reveal");
    gsap.fromTo(elements, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power3.out", delay: 1.5 });
  }, []);

  return (
    <main className="min-h-screen bg-[#FAFCFE] overflow-x-hidden relative">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-frosted border-b border-white/40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <MedicalLogo />
          <div className="hidden md:flex items-center gap-1">
            {["Platform", "Intelligence", "Impact", "About"].map((item) => (
              <button key={item} className="px-4 py-2 text-sm font-semibold text-muted hover:text-foreground transition-colors">{item}</button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/signin" className="text-sm font-bold text-muted hover:text-foreground transition-colors px-4 py-2">Sign In</Link>
            <Link href="/auth/signup" className="btn-primary text-sm py-2.5 px-5">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        <div className="absolute inset-0">
          <ECGBackground color="#DC2626" speed={1.5} amplitude={40} opacity={0.08} />
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-[#FAFCFE]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div className="text-center lg:text-left">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
              className="hero-reveal inline-flex items-center gap-2 px-4 py-2 bg-critical/10 text-critical text-xs font-black uppercase tracking-widest rounded-full mb-6">
              <Radio className="w-3 h-3 animate-pulse" />
              Live Patient Intelligence
            </motion.div>

            <div ref={headlineRef} className="mb-6">
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-foreground leading-[0.95] tracking-tight">
                {["EVERY", "SECOND", "MATTERS"].map((word, i) => (
                  <span key={i} className="headline-word inline-block mr-3 last:mr-0">{word}</span>
                ))}
              </h1>
            </div>

            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0, duration: 0.6 }} className="hero-reveal text-lg md:text-xl text-muted max-w-xl mx-auto lg:mx-0 mb-4 leading-relaxed font-medium">
              Predicting critical emergencies before they happen.
            </motion.p>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.6 }} className="hero-reveal text-base text-muted-light max-w-lg mx-auto lg:mx-0 mb-10">
              AI-powered patient intelligence for modern hospitals. Real-time monitoring, predictive analytics, and life-saving insights.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.6 }} className="hero-reveal flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <Link href="/auth/signin" className="btn-primary text-base py-4 px-8 shadow-glow">
                <Zap className="w-5 h-5" />
                Launch Command Center
              </Link>
              <Link href="/dashboard/demo" className="btn-secondary text-base py-4 px-8">
                <Play className="w-5 h-5" />
                Watch Live Demo
              </Link>
            </motion.div>
          </div>

          {/* Right: 3D Heart Visual */}
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.8, duration: 1.5, ease: "easeOut" }} className="relative h-[400px] md:h-[500px] lg:h-[600px]">
            {webglFailed ? (
              <MedicalCanvasFallback />
            ) : (
              <Canvas camera={{ position: [0, 0, 5], fov: 50 }} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
                <PerformanceMonitor onDecline={() => setWebglFailed(true)} flipflops={3} onFallback={() => setWebglFailed(true)} />
                <Suspense fallback={null}>
                  <FBXHeart />
                </Suspense>
              </Canvas>
            )}
            <div className="absolute inset-0 pointer-events-none">
              {floatingStats.map((stat, i) => {
                const positions = [
                  { top: "12%", left: "2%" }, { top: "8%", right: "8%" }, { bottom: "25%", left: "0%" }, { bottom: "12%", right: "2%" },
                ];
                const pos = positions[i];
                return (
                  <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 2 + i * 0.2, duration: 0.6 }} className="absolute pointer-events-auto" style={pos}>
                    <div className="glass-frosted rounded-2xl px-4 py-3 border border-white/50 shadow-soft hover:shadow-glow transition-all duration-500" style={{ minWidth: "140px" }}>
                      <div className="flex items-center gap-2 mb-1">
                        <stat.icon className="w-3.5 h-3.5" style={{ color: stat.color }} />
                        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: stat.color }}>{stat.label}</span>
                      </div>
                      <div className="text-xl font-black text-foreground">
                        {stat.value}<span className="text-sm text-muted">{stat.unit}</span>
                      </div>
                      <div className="text-[10px] text-muted mt-0.5">{stat.trend}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Health Intelligence Network Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent text-xs font-black uppercase tracking-widest rounded-full mb-4">
              <Brain className="w-3 h-3" />
              Inside the System
            </motion.div>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.6 }} className="text-4xl md:text-5xl font-black text-foreground tracking-tight mb-4">Inside the Cadre Care Brain</motion.h2>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.6 }} className="text-lg text-muted max-w-2xl mx-auto">An interactive 3D healthcare intelligence network connecting every patient, device, and caregiver in real-time.</motion.p>
          </div>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            className="h-[400px] md:h-[500px] rounded-3xl overflow-hidden glass-frosted shadow-soft border border-white/60 flex items-center justify-center bg-gradient-to-br from-primary/5 via-white to-secondary/5 relative">
            <div className="absolute inset-0 opacity-5">
              <ECGBackground color="#0EA5E9" speed={0.8} amplitude={30} opacity={0.3} />
            </div>
            <div className="relative z-10 text-center">
              <Brain className="w-16 h-16 text-primary/30 mx-auto mb-4" />
              <p className="text-muted font-medium">3D Healthcare Intelligence Network</p>
              <p className="text-sm text-muted-light mt-1">Interactive visualization available in Command Center</p>
              <Link href="/dashboard" className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white text-sm font-bold rounded-xl shadow-glow">
                Enter Command Center
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/3 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary text-xs font-black uppercase tracking-widest rounded-full mb-4">
              <Sparkles className="w-3 h-3" />
              Platform Capabilities
            </motion.div>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.6 }} className="text-4xl md:text-5xl font-black text-foreground tracking-tight mb-4">Life-Saving Intelligence</motion.h2>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.6 }} className="text-lg text-muted max-w-2xl mx-auto">Every feature designed to save lives. From prediction to response, Cadre Care delivers.</motion.p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div key={feature.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ delay: i * 0.1, duration: 0.6 }}
                className="group glass-frosted p-8 rounded-3xl shadow-soft border border-white/60 hover:shadow-card-hover hover:-translate-y-1 transition-all duration-500">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500" style={{ backgroundColor: `${feature.color}15` }}>
                  <feature.icon className="w-7 h-7" style={{ color: feature.color }} />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{feature.title}</h3>
                <p className="text-sm text-muted leading-relaxed mb-6">{feature.description}</p>
                <div className="flex items-center gap-3 pt-4 border-t border-border-light/30">
                  <span className="text-2xl font-black" style={{ color: feature.color }}>{feature.stat}</span>
                  <span className="text-xs text-muted font-medium">{feature.statLabel}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Clinical Outcomes */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-secondary/5 via-transparent to-primary/5" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-success/10 text-success text-xs font-black uppercase tracking-widest rounded-full mb-4">
              <TrendingUp className="w-3 h-3" />
              Proven Impact
            </motion.div>
            <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1, duration: 0.6 }} className="text-4xl md:text-5xl font-black text-foreground tracking-tight mb-4">Clinical Outcomes</motion.h2>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2, duration: 0.6 }} className="text-lg text-muted max-w-2xl mx-auto">Measurable results from hospitals using Cadre Care AI across their critical care units.</motion.p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {clinicalOutcomes.map((outcome, i) => (
              <motion.div key={outcome.metric} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.6 }}
                className="glass-frosted p-8 rounded-3xl text-center shadow-soft border border-white/60">
                <div className="w-14 h-14 rounded-2xl bg-background-muted flex items-center justify-center mx-auto mb-4">
                  <outcome.icon className="w-7 h-7 text-foreground" />
                </div>
                <div className="text-4xl md:text-5xl font-black text-foreground mb-2">{outcome.value}</div>
                <div className="text-sm text-muted font-medium">{outcome.metric}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <h2 className="text-4xl md:text-6xl font-black text-foreground tracking-tight mb-6">Ready to Save Lives?</h2>
            <p className="text-lg text-muted max-w-2xl mx-auto mb-10">Join hospitals using Cadre Care AI to predict emergencies, prevent code blue events, and deliver life-saving care.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/signup" className="btn-primary text-base py-4 px-10 shadow-glow">
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/dashboard/demo" className="btn-secondary text-base py-4 px-10">
                See Demo
                <ChevronRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-light/50 bg-white/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <MedicalLogo showText={true} />
            <div className="flex items-center gap-6 text-sm text-muted">
              <span>Platform</span><span>Intelligence</span><span>Impact</span><span>About</span>
            </div>
            <div className="text-sm text-muted-light">&copy; 2024 Cadre Care AI. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </main>
  );
}
