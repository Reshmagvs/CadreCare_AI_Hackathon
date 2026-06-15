"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

function HeartGeometry() {
  return useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 48, 48);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const y = v.y;
      const x = v.x;
      const z = v.z;

      // Bottom taper (apex)
      if (y < -0.25) {
        const t = Math.min(1, (Math.abs(y) - 0.25) / 0.75);
        const factor = 1.0 - t * 0.65;
        v.x *= Math.max(factor, 0.25);
        v.z *= Math.max(factor, 0.25);
      }

      // Top widening (atria)
      if (y > 0.35) {
        const t = Math.min(1, (y - 0.35) / 0.65);
        const widen = 1.0 + t * 0.55;
        v.x *= widen;
        v.z *= widen * 0.6;
      }

      // Flatten z for organic depth
      v.z *= 0.72;

      // Subtle bulge at center
      const bulge = Math.exp(-y * y * 1.8) * 0.12;
      v.x *= 1.0 + bulge;
      v.z *= 1.0 + bulge * 0.5;

      // Slight asymmetry for realism
      v.x += Math.sin(y * 2.5) * 0.03;

      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
}

function VesselGlow() {
  const groupRef = useRef<THREE.Group>(null);
  const vessels = useMemo(() => {
    const items: { mesh: THREE.Mesh; speed: number; offset: number }[] = [];
    const createVessel = (y: number, radius: number, color: string, speed: number, offset: number) => {
      const geo = new THREE.TorusGeometry(radius, 0.015, 8, 64, Math.PI * 1.2);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.y = y;
      return { mesh, speed, offset };
    };
    items.push(createVessel(0.65, 0.35, "#FF6B6B", 1.2, 0));
    items.push(createVessel(0.55, 0.28, "#FF8787", 1.5, 1));
    items.push(createVessel(0.45, 0.22, "#FFA8A8", 1.8, 2));
    items.push(createVessel(-0.2, 0.18, "#4ECDC4", 2.0, 0.5));
    return items;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    vessels.forEach((v) => {
      v.mesh.rotation.z = Math.sin(t * v.speed + v.offset) * 0.15;
      (v.mesh.material as THREE.MeshBasicMaterial).opacity = 0.25 + Math.sin(t * v.speed + v.offset) * 0.15;
    });
  });

  return <group ref={groupRef}>{vessels.map((v, i) => <primitive key={i} object={v.mesh} />)}</group>;
}

function PulseRings() {
  const groupRef = useRef<THREE.Group>(null);
  const rings = useMemo(() => [0, 1, 2].map((i) => {
    const geo = new THREE.RingGeometry(0.9 + i * 0.25, 0.94 + i * 0.25, 64);
    const mat = new THREE.MeshBasicMaterial({
      color: i === 0 ? "#DC2626" : i === 1 ? "#EF4444" : "#FCA5A5",
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    });
    return new THREE.Mesh(geo, mat);
  }), []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    rings.forEach((ring, i) => {
      const delay = i * 0.5;
      const cycle = (t * 1.2 + delay) % 2.5;
      const scale = 1 + cycle * 1.8;
      ring.scale.setScalar(scale);
      (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.3 - cycle * 0.12);
    });
  });

  return <group ref={groupRef}>{rings.map((r, i) => <primitive key={i} object={r} />)}</group>;
}

function BloodParticles() {
  const count = 40;
  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 0.3 + Math.random() * 0.6;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta) * 0.8;
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.9;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.5;
    }
    return positions;
  }, []);

  const ref = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const positions = ref.current.geometry.attributes.position.array as Float32Array;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      positions[idx + 1] += Math.sin(t * 2 + i) * 0.001;
      positions[idx] += Math.cos(t * 1.5 + i * 0.5) * 0.0005;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[particles, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#DC2626" size={0.02} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export default function AnatomicalHeart() {
  const heartRef = useRef<THREE.Mesh>(null);
  const geometry = HeartGeometry();

  useFrame((state) => {
    if (!heartRef.current) return;
    const t = state.clock.getElapsedTime();
    // Heartbeat: lub-dub
    const beat1 = Math.max(0, Math.sin(t * 4.5) * 0.5 + 0.5);
    const beat2 = Math.max(0, Math.sin(t * 4.5 - 0.25) * 0.4 + 0.4);
    const scale = 1 + beat1 * 0.06 + beat2 * 0.03;
    heartRef.current.scale.setScalar(scale);
    heartRef.current.rotation.y = Math.sin(t * 0.25) * 0.2;
    heartRef.current.rotation.x = Math.sin(t * 0.15) * 0.05;
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 4, 4]} intensity={2} color="#FFF5F5" />
      <pointLight position={[-4, -2, 3]} intensity={1.2} color="#FFCCCC" />
      <pointLight position={[0, 5, -3]} intensity={1.5} color="#CCF0FF" />
      <pointLight position={[-2, 3, -2]} intensity={0.8} color="#FFE4E4" />

      <mesh ref={heartRef} geometry={geometry} castShadow>
        <meshPhysicalMaterial
          color="#B91C1C"
          emissive="#DC2626"
          emissiveIntensity={0.25}
          transparent
          opacity={0.9}
          roughness={0.35}
          metalness={0.05}
          clearcoat={0.6}
          clearcoatRoughness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      <VesselGlow />
      <PulseRings />
      <BloodParticles />
    </>
  );
}
