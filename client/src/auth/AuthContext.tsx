import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi, clearTokens, hasAccessToken, saveTokens } from "../api/client";

interface AuthContextValue {
  isAuthenticated: boolean;
  signIn(email: string, password: string): Promise<void>;
  signOut(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(hasAccessToken);

  const signOut = useCallback(() => {
    clearTokens();
    setIsAuthenticated(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    saveTokens(result.accessToken, result.refreshToken);
    setIsAuthenticated(true);
  }, []);

  useEffect(() => {
    const handleExpiredSession = () => setIsAuthenticated(false);
    window.addEventListener("student-api:session-expired", handleExpiredSession);
    return () => window.removeEventListener("student-api:session-expired", handleExpiredSession);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, signIn, signOut }),
    [isAuthenticated, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
