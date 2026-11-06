import axiosInstance from "../axios";

export interface User {
  id: string;
  _id?: string;
  email: string;
  username: string;
  imageUrl?: string;
  role?: "user" | "partner" | "admin";
  approvalStatus?: "pending" | "approved" | "denied";
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  imageUrl?: string;
  role?: "user" | "partner";
}

export interface VerifyCodeData {
  email: string;
  verificationCode: string;
}

export interface AuthResponse {
  status: number;
  message: string;
  token?: string;
  user?: {
    id: string;
    email: string;
    username: string;
    imageUrl?: string;
    role?: "user" | "partner" | "admin";
    approvalStatus?: "pending" | "approved" | "denied";
  };
}

export interface RegisterResponse {
  status: number;
  message: string;
  tempUser?: {
    email: string;
    username: string;
  };
}

export interface VerifyResponse {
  status: number;
  message: string;
  token?: string;
  user?: {
    id: string;
    email: string;
    username: string;
    imageUrl?: string;
    role?: "user" | "partner" | "admin";
    approvalStatus?: "pending" | "approved" | "denied";
  };
}

function safeJsonParse<T>(json: string | null, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await axiosInstance.post<AuthResponse>(
      "/auth/login",
      credentials,
    );
    return response.data;
  },

  register: async (data: RegisterData): Promise<RegisterResponse> => {
    const response = await axiosInstance.post<RegisterResponse>(
      "/user/register",
      data,
    );
    return response.data;
  },

  verifyCode: async (data: VerifyCodeData): Promise<VerifyResponse> => {
    const response = await axiosInstance.post<VerifyResponse>(
      "/user/verify",
      data,
    );
    return response.data;
  },

  resendCode: async (
    email: string,
  ): Promise<{ status: number; message: string }> => {
    const response = await axiosInstance.post("/user/resend", { email });
    return response.data;
  },

  logout: () => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
      } catch (error) {
        console.error("Failed to clear auth data:", error);
      }
    }
  },

  getCurrentUser: () => {
    if (typeof window !== "undefined") {
      try {
        const userStr = localStorage.getItem("user");
        return safeJsonParse(userStr, null);
      } catch (error) {
        console.error("Failed to get current user:", error);
        return null;
      }
    }
    return null;
  },

  isAuthenticated: (): boolean => {
    if (typeof window !== "undefined") {
      try {
        const token = localStorage.getItem("authToken");
        return !!token;
      } catch {
        return false;
      }
    }
    return false;
  },

  storeAuthData: (
    token: string,
    user: {
      id: string;
      email: string;
      username: string;
      imageUrl?: string;
      role?: "user" | "partner" | "admin";
      approvalStatus?: "pending" | "approved" | "denied";
    },
  ) => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("authToken", token);
        localStorage.setItem("user", JSON.stringify(user));
      } catch (error) {
        console.error("Failed to store auth data:", error);
      }
    }
  },

  updateProfile: async (data: {
    username: string;
    imageUrl?: string;
  }): Promise<{ status: number; message: string; user?: User }> => {
    const response = await axiosInstance.put("/user/profile", data);
    return response.data;
  },
};