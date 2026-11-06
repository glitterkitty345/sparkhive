"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  email: string;
  username: string;
  imageUrl?: string;
  role?: "user" | "partner" | "admin";
  approvalStatus?: "pending" | "approved" | "denied";
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isPartner: boolean;
  isPending: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function safeJsonParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

function safeLocalStorage() {
  if (typeof window === "undefined") {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    };
  }
  return {
    getItem: (key: string) => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    setItem: (key: string, value: string) => {
      try {
        localStorage.setItem(key, value);
      } catch {
        console.error("Failed to save to localStorage");
      }
    },
    removeItem: (key: string) => {
      try {
        localStorage.removeItem(key);
      } catch {
        console.error("Failed to remove from localStorage");
      }
    },
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const storage = useMemo(() => safeLocalStorage(), []);

  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      const token = storage.getItem("authToken");
      const storedUser = storage.getItem("user");

      if (token && storedUser) {
        const parsedUser = safeJsonParse<User | null>(storedUser, null);
        if (parsedUser && parsedUser.id) {
          setUser(parsedUser);
        } else if (parsedUser && "_id" in parsedUser) {
          const transformedUser: User = {
            ...parsedUser,
            id: (parsedUser as { _id: string })._id,
          };
          setUser(transformedUser);
        } else {
          storage.removeItem("authToken");
          storage.removeItem("user");
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, [storage]);

  useEffect(() => {
    const handleLogout = () => {
      setUser(null);
      storage.removeItem("authToken");
      storage.removeItem("user");
    };

    window.addEventListener("auth:logout", handleLogout as EventListener);
    return () => {
      window.removeEventListener("auth:logout", handleLogout as EventListener);
    };
  }, [storage]);

  const login = useCallback(
    (token: string, userData: User) => {
      try {
        const transformedUser: User = userData.id
          ? userData
          : "_id" in userData
            ? { ...userData, id: (userData as { _id: string })._id }
            : userData;

        storage.setItem("authToken", token);
        storage.setItem("user", JSON.stringify(transformedUser));
        setUser(transformedUser);
      } catch (error) {
        console.error("Failed to store auth data:", error);
      }
    },
    [storage],
  );

  const logout = useCallback(() => {
    storage.removeItem("authToken");
    storage.removeItem("user");
    setUser(null);
    router.push("/");
  }, [router, storage]);

  const updateUser = useCallback(
    (userData: User) => {
      try {
        const transformedUser: User = userData.id
          ? userData
          : "_id" in userData
            ? { ...userData, id: (userData as { _id: string })._id }
            : userData;

        storage.setItem("user", JSON.stringify(transformedUser));
        setUser(transformedUser);
      } catch (error) {
        console.error("Failed to update user data:", error);
      }
    },
    [storage],
  );

  const value: AuthContextType = {
    user,
    isLoggedIn: !!user,
    isAdmin: user?.role === "admin",
    isPartner: user?.role === "partner",
    isPending: user?.approvalStatus === "pending",
    isLoading,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}