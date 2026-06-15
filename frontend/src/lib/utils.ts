import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number, decimals = 1): string {
  return num.toFixed(decimals);
}

export function getRiskColor(riskLevel: string): string {
  switch (riskLevel) {
    case "stable":
      return "#22C55E";
    case "monitor":
      return "#F59E0B";
    case "high":
      return "#EF4444";
    case "critical":
      return "#DC2626";
    default:
      return "#64748B";
  }
}

export function getRiskBg(riskLevel: string): string {
  switch (riskLevel) {
    case "stable":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "monitor":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "high":
      return "bg-red-50 text-red-700 border-red-200";
    case "critical":
      return "bg-red-100 text-red-800 border-red-300";
    default:
      return "bg-slate-50 text-slate-700 border-slate-200";
  }
}
