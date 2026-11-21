import axiosInstance from "../axios";
import { User } from "./auth";
import { Question, Solution } from "./questionsFund";

export interface Idea {
    _id: string;
    title: string;
    content: string;
    author: User;
    visibility: "pending" | "approved" | "denied" | "hidden";
    createdAt: string;
}

export interface AdminSettings {
    maxIdeasPerUserPerDay: number;
    homepageSpotlight?: {
        activeMode: 'auto' | 'manual';
        manualIdeaIds: string[];
        limit: number;
    };
}

export const adminAPI = {
    getUsers: async (filter?: { status?: string; approvalStatus?: string }): Promise<User[]> => {
        const response = await axiosInstance.get<{ data: User[] }>("/admin/users", {
            params: filter
        });
        return response.data.data || [];
    },

    approveUser: async (userId: string): Promise<User> => {
        const response = await axiosInstance.put(`/admin/users/${userId}/approve`);
        return response.data;
    },

    denyUser: async (userId: string): Promise<User> => {
        const response = await axiosInstance.put(`/admin/users/${userId}/deny`);
        return response.data;
    },

    getIdeas: async (visibility?: string): Promise<Idea[]> => {
        const response = await axiosInstance.get<{ data: Idea[] }>("/admin/ideas", {
            params: { visibility }
        });
        return response.data.data || [];
    },

    approveIdea: async (ideaId: string): Promise<Idea> => {
        const response = await axiosInstance.put(`/admin/ideas/${ideaId}/approve`);
        return response.data;
    },

    denyIdea: async (ideaId: string): Promise<Idea> => {
        const response = await axiosInstance.put(`/admin/ideas/${ideaId}/deny`);
        return response.data;
    },

    hideIdea: async (ideaId: string): Promise<Idea> => {
        const response = await axiosInstance.put(`/admin/ideas/${ideaId}/hide`);
        return response.data;
    },

    getSettings: async (): Promise<AdminSettings> => {
        const response = await axiosInstance.get<{ data: AdminSettings }>("/admin/settings");
        return response.data.data;
    },

    updateSettings: async (settings: Partial<AdminSettings>): Promise<AdminSettings> => {
        const response = await axiosInstance.put<{ data: AdminSettings }>("/admin/settings", settings);
        return response.data.data;
    },

    // --- Questions Fund Admin ---

    getQuestionsFund: async (params?: { status?: string; search?: string; page?: number; limit?: number }): Promise<{ data: Question[]; pagination: { total: number; page: number; limit: number; pages: number } }> => {
        const response = await axiosInstance.get("/admin/questions-fund", { params });
        return response.data;
    },

    approveQuestion: async (id: string): Promise<{ data: Question }> => {
        const response = await axiosInstance.put(`/admin/questions-fund/${id}/approve`);
        return response.data;
    },

    rejectQuestion: async (id: string): Promise<{ data: Question }> => {
        const response = await axiosInstance.put(`/admin/questions-fund/${id}/reject`);
        return response.data;
    },

    updateQuestionStatus: async (id: string, status: string): Promise<{ data: Question }> => {
        const response = await axiosInstance.put(`/admin/questions-fund/${id}/status`, { status });
        return response.data;
    },

    toggleQuestionFeatured: async (id: string): Promise<{ data: Question }> => {
        const response = await axiosInstance.put(`/admin/questions-fund/${id}/feature`);
        return response.data;
    },

    setQuestionOrder: async (id: string, displayOrder: number): Promise<{ data: Question }> => {
        const response = await axiosInstance.put(`/admin/questions-fund/${id}/order`, { displayOrder });
        return response.data;
    },

    removeSolution: async (id: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/admin/questions-fund/solutions/${id}`);
        return response.data;
    },

    togglePinSolution: async (id: string): Promise<{ data: Solution }> => {
        const response = await axiosInstance.put(`/admin/questions-fund/solutions/${id}/pin`);
        return response.data;
    },
};