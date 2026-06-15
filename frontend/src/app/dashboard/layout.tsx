"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Activity,
  Brain,
  Building2,
  AlertTriangle,
  BarChart3,
  Users,
  Play,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  ChevronRight,
  Radio,
  Sparkles,
  LogOut,
  FileText,
  Shield,
  Server,
  Stethoscope,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

const allNavItems = [
  { label: "Command Center", href: "/dashboard", icon: LayoutDashboard, roles: ["admin", "doctor", "nurse", "it", "emergency"] },
  { label: "Patients", href: "/dashboard/patients", icon: Users, roles: ["admin", "doctor", "nurse", "emergency"] },
  { label: "Monitoring", href: "/dashboard/monitoring", icon: Activity, roles: ["admin", "doctor", "nurse", "emergency"] },
  { label: "Hospital Twin", href: "/dashboard/hospital-twin", icon: Building2, roles: ["admin", "doctor", "nurse", "emergency"] },
  { label: "AI Predictions", href: "/dashboard/ai-predictions", icon: Brain, roles: ["admin", "doctor", "emergency"] },
  { label: "Alerts", href: "/dashboard/alerts", icon: AlertTriangle, roles: ["admin", "doctor", "nurse", "it", "emergency"] },
  { label: "Analytics", href: "/dashboard/analytics", icon: BarChart3, roles: ["admin", "doctor", "it"] },
  { label: "Reports", href: "/dashboard/reports", icon: FileText, roles: ["admin", "doctor"] },
  { label: "Users", href: "/dashboard/users", icon: Shield, roles: ["admin"] },
  { label: "Infrastructure", href: "/dashboard/infrastructure", icon: Server, roles: ["admin", "it"] },
  { label: "Demo Mode", href: "/dashboard/demo", icon: Play, roles: ["admin", "doctor", "nurse", "it", "emergency"] },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, roles: ["admin", "doctor", "nurse", "it", "emergency"] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth/signin");
    }
  }, [isAuthenticated, router]);

  const navItems = allNavItems.filter((item) => user && item.roles.includes(user.role));

  const handleLogout = () => {
    logout();
    router.push("/auth/signin");
  };

  const initials = user ? `${user.first_name.charAt(0)}${user.last_name.charAt(0)}` : "CC";
  const userRoleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "";
  const specializationLabel = user?.specialization
    ? user.specialization.charAt(0).toUpperCase() + user.specialization.slice(1)
    : "";
  const displayRole = specializationLabel || userRoleLabel;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 glass-frosted border-r border-white/60 backdrop-blur-2xl flex flex-col transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-white/40">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-critical to-red-600 flex items-center justify-center shadow-glow">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-black text-foreground tracking-tight">Cadre Care</div>
              <div className="text-[10px] text-muted font-bold uppercase tracking-widest">Command Center</div>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all duration-300 group ${
                  isActive
                    ? "bg-gradient-to-r from-primary/15 to-secondary/10 text-primary shadow-soft"
                    : "text-muted hover:text-foreground hover:bg-white/60"
                }`}
              >
                <item.icon className={`w-5 h-5 transition-colors ${isActive ? "text-primary" : "text-muted-light group-hover:text-primary"}`} />
                <span>{item.label}</span>
                {item.href === "/dashboard/alerts" && (
                  <span className="ml-auto px-2 py-0.5 bg-critical text-white text-[10px] font-black rounded-full">3</span>
                )}
                {isActive && <ChevronRight className="w-4 h-4 ml-auto text-primary" />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-white/40 space-y-2">
          <div className="flex items-center gap-3 p-3 bg-white/60 rounded-2xl">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-black shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-foreground truncate">{user?.first_name} {user?.last_name}</div>
              <div className="text-[10px] text-muted font-bold uppercase tracking-wider">{displayRole}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-bold text-muted hover:text-critical hover:bg-critical/5 transition-all">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </motion.aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        {/* Command Bar */}
        <header className="sticky top-0 z-30 glass-frosted border-b border-white/40 backdrop-blur-2xl">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 hover:bg-white/60 rounded-xl transition-colors">
                <Menu className="w-5 h-5 text-foreground" />
              </button>
              <div className="hidden md:flex items-center gap-2">
                <Radio className="w-4 h-4 text-success animate-pulse" />
                <span className="text-xs font-bold text-success uppercase tracking-wider">System Online</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-light" />
                <input
                  type="text"
                  placeholder="Search patients, alerts..."
                  className="w-64 premium-input pl-10 py-2.5 text-sm"
                />
              </div>
              <button className="relative p-2.5 bg-white/60 rounded-xl hover:bg-white transition-colors shadow-soft">
                <Bell className="w-5 h-5 text-foreground" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-critical text-white text-[10px] font-black rounded-full flex items-center justify-center">
                  3
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
