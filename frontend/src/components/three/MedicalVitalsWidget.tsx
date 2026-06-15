"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { Activity, Heart, ShieldCheck, Clock } from "lucide-react";

function FloatingWidget({
  position,
  label,
  value,
  icon: Icon,
  color,
  orbitSpeed,
  orbitRadius,
  orbitOffset,
}: {
  position: [number, number, number];
  label: string;
  value: string;
  icon: typeof Activity;
  color: string;
  orbitSpeed: number;
  orbitRadius: number;
  orbitOffset: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    const angle = t * orbitSpeed + orbitOffset;
    ref.current.position.x = Math.cos(angle) * orbitRadius;
    ref.current.position.z = Math.sin(angle) * orbitRadius;
    ref.current.position.y = position[1] + Math.sin(t * 0.5 + orbitOffset) * 0.3;
    ref.current.rotation.y = -angle + Math.PI / 2;
    ref.current.lookAt(0, position[1], 0);
  });

  return (
    <group ref={ref} position={position}>
      <Html center transform distanceFactor={8}>
        <div
          className="glass-frosted rounded-2xl px-4 py-3 border border-white/40 shadow-glow pointer-events-none"
          style={{ minWidth: "160px" }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Icon className="w-4 h-4" style={{ color }} />
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color }}>
              {label}
            </span>
          </div>
          <div className="text-xl font-black text-foreground">{value}</div>
          <div className="w-full h-1 bg-white/20 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full rounded-full animate-pulse"
              style={{ width: "75%", backgroundColor: color }}
            />
          </div>
        </div>
      </Html>
      {/* Connector line */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array([0, 0, 0, -position[0], -position[1], -position[2]]), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.15} />
      </line>
    </group>
  );
}

export default function MedicalVitalsWidgets() {
  const widgets = useMemo(
    () => [
      { label: "Patients", value: "142", icon: Activity, color: "#0EA5E9", orbitSpeed: 0.15, orbitRadius: 3.2, orbitOffset: 0, position: [0, 1.2, 0] as [number, number, number] },
      { label: "Accuracy", value: "97.1%", icon: ShieldCheck, color: "#22C55E", orbitSpeed: 0.12, orbitRadius: 3.5, orbitOffset: 1.57, position: [0, -0.5, 0] as [number, number, number] },
      { label: "Critical", value: "8", icon: Heart, color: "#EF4444", orbitSpeed: 0.18, orbitRadius: 2.8, orbitOffset: 3.14, position: [0, 0.3, 0] as [number, number, number] },
      { label: "Response", value: "4.2s", icon: Clock, color: "#F59E0B", orbitSpeed: 0.14, orbitRadius: 3.0, orbitOffset: 4.71, position: [0, -1.2, 0] as [number, number, number] },
    ],
    []
  );

  return (
    <>
      {widgets.map((w, i) => (
        <FloatingWidget key={i} {...w} />
      ))}
    </>
  );
}
