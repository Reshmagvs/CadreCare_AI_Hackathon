"use client";

import { useRef, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  Heart,
  Watch,
  Waves,
  Brain,
  AlertTriangle,
  Shield,
  Stethoscope,
  UserRound,
  Activity,
} from "lucide-react";

interface NodeData {
  id: string;
  label: string;
  icon: typeof Heart;
  color: string;
  position: [number, number, number];
  description: string;
  connections: string[];
}

const nodes: NodeData[] = [
  { id: "patients", label: "Patients", icon: Heart, color: "#EF4444", position: [-2.5, 1.5, 0], description: "Continuous vital stream monitoring", connections: ["wearables", "vitals", "ai_engine"] },
  { id: "wearables", label: "Wearables", icon: Watch, color: "#0EA5E9", position: [-3.5, 0, 1], description: "Real-time biometric data streams", connections: ["patients", "vitals"] },
  { id: "vitals", label: "Vital Streams", icon: Waves, color: "#14B8A6", position: [-1.5, 0, 1.5], description: "Heart rate, SpO2, BP, temperature", connections: ["patients", "wearables", "ai_engine"] },
  { id: "ai_engine", label: "AI Engine", icon: Brain, color: "#8B5CF6", position: [0, 0.5, 0], description: "Multi-model ensemble predictions", connections: ["patients", "vitals", "code_blue", "risk_engine", "doctors", "nurses"] },
  { id: "code_blue", label: "Code Blue", icon: AlertTriangle, color: "#DC2626", position: [1.5, 2, -0.5], description: "Critical event prediction", connections: ["ai_engine", "emergency"] },
  { id: "risk_engine", label: "Risk Engine", icon: Shield, color: "#F59E0B", position: [1.5, -0.5, 1], description: "Dynamic risk scoring per patient", connections: ["ai_engine", "doctors"] },
  { id: "doctors", label: "Doctors", icon: Stethoscope, color: "#0EA5E9", position: [2.5, -1.5, -0.5], description: "AI-assisted clinical decisions", connections: ["ai_engine", "risk_engine", "emergency"] },
  { id: "nurses", label: "Nurses", icon: UserRound, color: "#22C55E", position: [0.5, -2, 1], description: "Real-time priority queue", connections: ["ai_engine", "emergency"] },
  { id: "emergency", label: "Emergency", icon: Activity, color: "#EF4444", position: [3, 0.5, 1.5], description: "Rapid response coordination", connections: ["code_blue", "doctors", "nurses"] },
];

function ConnectionLine({ start, end, color }: { start: [number, number, number]; end: [number, number, number]; color: string }) {
  const lineObj = useMemo(() => {
    const p1 = new THREE.Vector3(...start);
    const p2 = new THREE.Vector3(...end);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y += 0.3;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const points = curve.getPoints(20);
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.15 });
    return new THREE.Line(geo, mat);
  }, [start, end, color]);

  useFrame((state) => {
    const mat = lineObj.material as THREE.LineBasicMaterial;
    mat.opacity = 0.15 + Math.sin(state.clock.getElapsedTime() * 2) * 0.05;
  });

  return <primitive object={lineObj} />;
}

function DataStream({ start, end, color }: { start: [number, number, number]; end: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const t = (state.clock.getElapsedTime() * 0.5) % 1;
    const p1 = new THREE.Vector3(...start);
    const p2 = new THREE.Vector3(...end);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    mid.y += 0.3;
    const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
    const pos = curve.getPoint(t);
    ref.current.position.copy(pos);
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.04, 8, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} transparent opacity={0.8} />
    </mesh>
  );
}

function NetworkNode({ node, isHovered, onHover }: { node: NodeData; isHovered: boolean; onHover: (id: string | null) => void }) {
  const ref = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current || !pulseRef.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.position.y = node.position[1] + Math.sin(t * 0.5 + node.position[0]) * 0.1;
    const pulse = 1 + Math.sin(t * 3 + node.position[0]) * 0.1;
    pulseRef.current.scale.setScalar(pulse);
  });

  const Icon = node.icon;

  return (
    <group
      ref={ref}
      position={node.position}
      onPointerOver={() => onHover(node.id)}
      onPointerOut={() => onHover(null)}
      onClick={() => onHover(isHovered ? null : node.id)}
    >
      {/* Glow ring */}
      <mesh ref={pulseRef}>
        <ringGeometry args={[0.25, 0.35, 32]} />
        <meshStandardMaterial
          color={node.color}
          transparent
          opacity={isHovered ? 0.4 : 0.15}
          side={THREE.DoubleSide}
          emissive={node.color}
          emissiveIntensity={isHovered ? 1 : 0.3}
        />
      </mesh>

      {/* Core sphere */}
      <mesh>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial
          color={node.color}
          emissive={node.color}
          emissiveIntensity={isHovered ? 2 : 0.8}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Label */}
      <Html center distanceFactor={6}>
        <div
          className={`text-center transition-all duration-300 ${isHovered ? "scale-110" : ""}`}
          style={{ pointerEvents: "none" }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-1"
            style={{ backgroundColor: `${node.color}20` }}
          >
            <Icon className="w-4 h-4" style={{ color: node.color }} />
          </div>
          <div
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              isHovered ? "bg-white/80 shadow-soft" : "bg-white/50"
            }`}
            style={{ color: node.color }}
          >
            {node.label}
          </div>
        </div>
      </Html>

      {/* Expanded info on hover */}
      {isHovered && (
        <Html center distanceFactor={4} position={[0, 0.6, 0]}>
          <div className="glass-frosted rounded-2xl p-4 shadow-glow border border-white/60 max-w-[200px] pointer-events-none">
            <div className="text-sm font-bold text-foreground mb-1">{node.label}</div>
            <div className="text-xs text-muted leading-relaxed">{node.description}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function HealthIntelligenceNetwork({ className = "" }: { className?: string }) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.08) * 0.2;
    }
  });

  const connections = useMemo(() => {
    const lines: { start: [number, number, number]; end: [number, number, number]; color: string; id: string }[] = [];
    const streams: { start: [number, number, number]; end: [number, number, number]; color: string; id: string }[] = [];

    nodes.forEach((node) => {
      node.connections.forEach((targetId) => {
        const target = nodes.find((n) => n.id === targetId);
        if (!target) return;
        if (node.id < target.id) { // avoid duplicates
          lines.push({
            start: node.position,
            end: target.position,
            color: node.color,
            id: `${node.id}-${targetId}`,
          });
          streams.push({
            start: node.position,
            end: target.position,
            color: node.color,
            id: `stream-${node.id}-${targetId}`,
          });
        }
      });
    });
    return { lines, streams };
  }, []);

  return (
    <div className={`w-full h-full ${className}`}>
      <CanvasWrapper>
        <group ref={groupRef}>
          {connections.lines.map((conn) => (
            <ConnectionLine key={conn.id} {...conn} />
          ))}
          {connections.streams.map((stream) => (
            <DataStream key={stream.id} {...stream} />
          ))}
          {nodes.map((node) => (
            <NetworkNode
              key={node.id}
              node={node}
              isHovered={hoveredNode === node.id}
              onHover={setHoveredNode}
            />
          ))}
        </group>
      </CanvasWrapper>
    </div>
  );
}

function CanvasWrapper({ children }: { children: React.ReactNode }) {
  const { camera } = useThree();
  camera.position.set(0, 2, 8);

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1.5} />
      <pointLight position={[-5, -3, 3]} intensity={0.8} color="#0EA5E9" />
      {children}
    </>
  );
}
