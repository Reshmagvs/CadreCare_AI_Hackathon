"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface OrganHighlight {
  organ: "heart" | "brain" | "lungs" | "stomach" | "liver" | "kidneys" | null;
  risk: "low" | "moderate" | "high" | "critical";
}

function BodyGeometry() {
  return useMemo(() => {
    // Torso
    const torsoGeo = new THREE.CapsuleGeometry(0.35, 1.2, 8, 16);
    torsoGeo.translate(0, 0.3, 0);
    // Head
    const headGeo = new THREE.SphereGeometry(0.22, 16, 16);
    headGeo.translate(0, 1.35, 0);
    // Arms
    const leftArmGeo = new THREE.CapsuleGeometry(0.08, 0.8, 4, 8);
    leftArmGeo.rotateZ(0.15);
    leftArmGeo.translate(-0.55, 0.4, 0);
    const rightArmGeo = new THREE.CapsuleGeometry(0.08, 0.8, 4, 8);
    rightArmGeo.rotateZ(-0.15);
    rightArmGeo.translate(0.55, 0.4, 0);
    // Legs
    const leftLegGeo = new THREE.CapsuleGeometry(0.1, 1.0, 4, 8);
    leftLegGeo.translate(-0.18, -1.1, 0);
    const rightLegGeo = new THREE.CapsuleGeometry(0.1, 1.0, 4, 8);
    rightLegGeo.translate(0.18, -1.1, 0);

    // Merge geometries
    const geometries = [torsoGeo, headGeo, leftArmGeo, rightArmGeo, leftLegGeo, rightLegGeo];
    const merged = new THREE.BufferGeometry();
    // Simple approach: we'll create separate meshes instead of merging
    return { torsoGeo, headGeo, leftArmGeo, rightArmGeo, leftLegGeo, rightLegGeo };
  }, []);
}

function OrganGlow({ organ, risk }: { organ: string; risk: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const colorMap: Record<string, string> = {
    low: "#22C55E",
    moderate: "#F59E0B",
    high: "#EF4444",
    critical: "#DC2626",
  };
  const posMap: Record<string, [number, number, number]> = {
    heart: [0.08, 0.55, 0.15],
    brain: [0, 1.35, 0],
    lungs: [0, 0.7, 0.12],
    stomach: [0, 0.15, 0.15],
    liver: [0.15, 0.25, 0.12],
    kidneys: [0, 0.1, 0.15],
  };

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    const scale = 1 + Math.sin(t * 3) * 0.15;
    ref.current.scale.setScalar(scale);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.3 + Math.sin(t * 2) * 0.15;
  });

  const pos = posMap[organ] || [0, 0, 0];
  const color = colorMap[risk] || "#0EA5E9";

  return (
    <mesh ref={ref} position={pos}>
      <sphereGeometry args={[0.18, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.4} />
    </mesh>
  );
}

export default function HumanBody({ highlight }: { highlight?: OrganHighlight }) {
  const groupRef = useRef<THREE.Group>(null);
  const geos = BodyGeometry();

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.3) * 0.3;
  });

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: "#E2E8F0",
    transparent: true,
    opacity: 0.85,
    roughness: 0.3,
    metalness: 0.05,
    clearcoat: 0.5,
    side: THREE.DoubleSide,
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 3]} intensity={1.5} color="#FFF5F5" />
      <pointLight position={[-3, 0, 3]} intensity={0.8} color="#CCF0FF" />
      <pointLight position={[0, 4, -2]} intensity={0.8} />

      <mesh geometry={geos.torsoGeo} material={bodyMaterial} />
      <mesh geometry={geos.headGeo} material={bodyMaterial} />
      <mesh geometry={geos.leftArmGeo} material={bodyMaterial} />
      <mesh geometry={geos.rightArmGeo} material={bodyMaterial} />
      <mesh geometry={geos.leftLegGeo} material={bodyMaterial} />
      <mesh geometry={geos.rightLegGeo} material={bodyMaterial} />

      {highlight?.organ && <OrganGlow organ={highlight.organ} risk={highlight.risk} />}
    </group>
  );
}
