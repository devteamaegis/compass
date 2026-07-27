import { createContext, useContext } from "react";

// Context and hook live apart from <AuthProvider> so the provider file only
// exports a component — otherwise Fast Refresh can't hot-reload it.

export const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
