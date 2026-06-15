import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserRole = "admin" | "doctor" | "nurse" | "emergency" | "it";
export type DoctorSpecialization = "cardiologist" | "neurologist" | "pulmonologist" | "general";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  specialization?: DoctorSpecialization;
  is_active: boolean;
  created_at: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  isAdmin: () => boolean;
  isDoctor: () => boolean;
  isNurse: () => boolean;
  isIT: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      hasRole: (roles) => {
        const user = get().user;
        return user ? roles.includes(user.role) : false;
      },
      isAdmin: () => get().user?.role === "admin",
      isDoctor: () => get().user?.role === "doctor",
      isNurse: () => get().user?.role === "nurse",
      isIT: () => get().user?.role === "it",
    }),
    {
      name: "cadrecare-auth",
    }
  )
);
