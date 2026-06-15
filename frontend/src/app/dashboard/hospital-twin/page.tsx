"use client";

import { useRef, useState, useEffect, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { Users, Activity, ChevronRight, Sparkles } from "lucide-react";

const floors = [
  { level: 3, name: "ICU Floor", patients: 12, critical: 4, color: "#EF4444" },
  { level: 2, name: "General Ward B", patients: 28, critical: 1, color: "#F59E0B" },
  { level: 1, name: "General Ward A", patients: 32, critical: 0, color: "#22C55E" },
  { level: 0, name: "Emergency", patients: 18, critical: 3, color: "#EF4444" },
];

const patientNodes = [
  { id: "P104", x: 1.5, y: 3.2, z: 0.5, risk: "critical", name: "Robert Williams" },
  { id: "P089", x: -1.2, y: 3.2, z: -0.8, risk: "high", name: "Margaret Chen" },
  { id: "P112", x: 0.8, y: 2.2, z: 1.0, risk: "high", name: "James Miller" },
  { id: "P095", x: -0.5, y: 1.2, z: 0.3, risk: "monitor", name: "Lisa Johnson" },
  { id: "P078", x: 1.0, y: 2.2, z: -1.2, risk: "monitor", name: "David Park" },
  { id: "P045", x: -1.5, y: 1.2, z: 0.8, risk: "stable", name: "Emma Davis" },
];

function Building() {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.1) * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      {floors.map((floor, i) => (
        <group key={i} position={[0, floor.level * 1.2 - 1.8, 0]}>
          <mesh>
            <boxGeometry args={[4, 0.8, 3]} />
            <meshStandardMaterial color="#F8FAFC" transparent opacity={0.3} />
          </mesh>
          <mesh>
            <boxGeometry args={[4.02, 0.82, 3.02]} />
            <meshStandardMaterial color={floor.color} transparent opacity={0.08} wireframe />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(4, 0.8, 3)]} />
            <lineBasicMaterial color="#E2E8F0" transparent opacity={0.4} />
          </lineSegments>
        </group>
      ))}
      {patientNodes.map((node, i) => {
        const color = node.risk === "critical" ? "#EF4444" : node.risk === "high" ? "#F59E0B" : node.risk === "monitor" ? "#8B5CF6" : "#22C55E";
        return (
          <group key={i} position={[node.x, node.y, node.z]}>
            <mesh>
              <sphereGeometry args={[0.12, 16, 16]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
            </mesh>
            <pointLight color={color} intensity={0.5} distance={2} />
          </group>
        );
      })}
      {floors.map((floor, i) => (
        <Text key={`label-${i}`} position={[-2.3, floor.level * 1.2 - 1.8, 0]} fontSize={0.15} color="#64748B" anchorX="right">
          {floor.name}
        </Text>
      ))}
    </group>
  );
}

export default function HospitalTwinPage() {
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pageRef.current) return;
    const cards = pageRef.current.querySelectorAll(".reveal-card");
    gsap.fromTo(cards, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: "power3.out", delay: 0.2 });
  }, []);

  const selectedPatientData = patientNodes.find((p) => p.id === selectedPatient);

  return (
    <div ref={pageRef} className="space-y-6">
      <div className="reveal-card flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-secondary" />
            <span className="text-xs font-bold text-secondary uppercase tracking-widest">Digital Twin</span>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Hospital Twin</h1>
          <p className="text-sm text-muted mt-1">Interactive 3D visualization of all patients and wards</p>
        </div>
        <div className="flex items-center gap-2 px-5 py-3 glass-frosted rounded-2xl shadow-soft">
          <Users className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold text-foreground">{patientNodes.length} Patients Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 reveal-card glass-frosted rounded-3xl shadow-soft border border-white/60 overflow-hidden relative" style={{ height: "600px" }}>
          <Suspense fallback={<div className="w-full h-full flex items-center justify-center text-muted">Loading 3D Scene...</div>}>
            <Canvas camera={{ position: [5, 4, 6], fov: 50 }} dpr={[1, 1.5]}>
              <ambientLight intensity={0.6} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <pointLight position={[-10, -10, -10]} intensity={0.3} color="#0EA5E9" />
              <Building />
              <OrbitControls enablePan autoRotate autoRotateSpeed={0.5} />
            </Canvas>
          </Suspense>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {[
                { label: "Stable", color: "#22C55E" },
                { label: "Monitor", color: "#8B5CF6" },
                { label: "High Risk", color: "#F59E0B" },
                { label: "Critical", color: "#EF4444" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-1.5 px-3 py-1.5 glass-frosted rounded-full">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                  <span className="text-[10px] text-muted font-semibold">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="reveal-card glass-frosted rounded-3xl p-5 shadow-soft border border-white/60">
            <h3 className="font-bold text-foreground mb-4 text-sm">Ward Overview</h3>
            <div className="space-y-2">
              {floors.map((floor, i) => (
                <button key={i} onClick={() => setSelectedFloor(selectedFloor === i ? null : i)} className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all duration-300 ${selectedFloor === i ? "bg-primary/10 border border-primary/20" : "bg-background-soft hover:bg-white"}`}>
                  <div>
                    <div className="text-sm font-bold text-foreground">{floor.name}</div>
                    <div className="text-[10px] text-muted font-medium">{floor.patients} patients</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {floor.critical > 0 && <span className="px-2 py-0.5 bg-critical/10 text-critical text-[10px] font-bold rounded-full">{floor.critical}</span>}
                    <ChevronRight className={`w-4 h-4 text-muted transition-transform ${selectedFloor === i ? "rotate-90" : ""}`} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {selectedPatientData && (
              <motion.div key={selectedPatientData.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="glass-frosted rounded-3xl p-5 shadow-soft border border-white/60">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className={`w-4 h-4 ${selectedPatientData.risk === "critical" ? "text-critical" : "text-warning"}`} />
                  <span className="font-bold text-foreground text-sm">{selectedPatientData.name}</span>
                  <span className="text-[10px] text-muted font-medium">{selectedPatientData.id}</span>
                </div>
                <div className={`text-2xl font-black mb-1 capitalize ${selectedPatientData.risk === "critical" ? "text-critical" : selectedPatientData.risk === "high" ? "text-warning" : selectedPatientData.risk === "monitor" ? "text-accent" : "text-success"}`}>{selectedPatientData.risk}</div>
                <p className="text-xs text-muted mb-3">Risk Level</p>
                <button className="w-full py-2.5 bg-gradient-to-r from-primary to-secondary text-white text-xs font-bold rounded-xl shadow-glow">Open Patient Profile</button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="reveal-card glass-frosted rounded-3xl p-5 shadow-soft border border-white/60">
            <h3 className="font-bold text-foreground mb-4 text-sm">Occupancy</h3>
            <div className="space-y-3">
              {floors.map((floor, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-muted font-medium">{floor.name}</span>
                    <span className="text-xs font-bold text-foreground">{Math.round((floor.patients / 40) * 100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-background-soft rounded-full overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${(floor.patients / 40) * 100}%` }} transition={{ duration: 1, delay: i * 0.1 }} className="h-full rounded-full" style={{ backgroundColor: floor.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
