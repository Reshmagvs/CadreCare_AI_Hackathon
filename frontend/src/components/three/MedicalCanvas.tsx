"use client";

import { Suspense, useState, ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";

interface MedicalCanvasProps {
  children: ReactNode;
  fallback: ReactNode;
  className?: string;
  camera?: any;
  dpr?: [number, number];
}

export default function MedicalCanvas({
  children,
  fallback,
  className = "",
  camera = { position: [0, 0, 5], fov: 45 },
  dpr = [1, 1] as [number, number],
}: MedicalCanvasProps) {
  const [isSlow, setIsSlow] = useState(false);
  const [hasError, setHasError] = useState(false);

  if (hasError || isSlow) {
    return (
      <div className={`relative ${className}`}>
        {fallback}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <Canvas
        camera={camera}
        dpr={dpr}
        gl={{ antialias: true, alpha: true }}
        onCreated={() => {}}
        onError={() => setHasError(true)}
        style={{ position: "absolute", inset: 0 }}
      >
        <PerformanceMonitor
          onDecline={() => setIsSlow(true)}
          flipflops={3}
          onFallback={() => setIsSlow(true)}
        />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
      {fallback}
    </div>
  );
}
