import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchCurrentUser, login as apiLogin, logout as apiLogout, type AdminUser } from "@/lib/adminApi";

type AuthState = {
  user: AdminUser | null;
  status: "checking" | "authenticated" | "unauthenticated";
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<AuthState["status"]>("checking");

  useEffect(() => {
    let cancelled = false;
    fetchCurrentUser().then((current) => {
      if (cancelled) return;
      setUser(current);
      setStatus(current ? "authenticated" : "unauthenticated");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const login: AuthState["login"] = async (email, password) => {
    const loggedInUser = await apiLogin(email, password);
    setUser(loggedInUser);
    setStatus("authenticated");
  };

  const logout: AuthState["logout"] = async () => {
    await apiLogout();
    setUser(null);
    setStatus("unauthenticated");
  };

  return (
    <AuthContext.Provider value={{ user, status, login, logout }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
