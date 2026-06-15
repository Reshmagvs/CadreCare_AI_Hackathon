"use client";

import { Activity } from "lucide-react";

interface MedicalLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export default function MedicalLogo({ className = "", size = 36, showText = true }: MedicalLogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className="rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg"
        style={{ width: size, height: size }}
      >
        <Activity className="text-white" style={{ width: size * 0.55, height: size * 0.55 }} />
      </div>
      {showText && (
        <span className="text-lg font-black text-foreground tracking-tight">Cadre Care</span>
      )}
    </div>
  );
}
