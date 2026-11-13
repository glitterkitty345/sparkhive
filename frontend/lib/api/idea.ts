import axiosInstance from "../axios";
import { logError } from "../errors";

export interface CreateIdeaData {
  title: string;
  category: string;
  raw_submission: string;
  summary: string;
}

export interface AIAnalysis {
  hypothesis: string;
  oneLiner: string;
  plausibility: string;
}

export interface IdeaAuthor {
  _id: string;
  username: string;
  imageUrl?: string;
}

export interface Idea {
  _id: string;
  title: string;
  category: string;
  raw_submission: string;
  summary: string;
  hypothesis?: string;
  aiAnalysis?: AIAnalysis;
  author: IdeaAuthor;
  aiStatus: "idle" | "pending" | "completed" | "failed";
  visibility?: "pending" | "approved" | "denied" | "hidden";
  voteCount: number;
  hasVoted: boolean;
  isBookmarked: boolean;
  bookmarks?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateIdeaResponse {
  status: number;
  message: string;
  data?: Idea;
}

export interface GetIdeasResponse {
  status: number;
  message: string;
  data?: Idea[];
}

export interface GetIdeaResponse {
  status: number;
  message: string;
  data?: Idea;
}

function validateIdea(idea: unknown): idea is Idea {
  if (!idea || typeof idea !== "object") return false;
  const i = idea as Partial<Idea>;
  return !!(i._id && i.title && i.author);
}

function validateIdeas(ideas: unknown): ideas is Idea[] {
  if (!Array.isArray(ideas)) return false;
  return ideas.every(validateIdea);
}

const ideaAPI = {
  // Delete idea by ID
  deleteIdea: async (
    id: string,
  ): Promise<{ status: number; message: string }> => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid idea ID");
      }
      const response = await axiosInstance.delete(`/ideas/${id}`);
      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.deleteIdea");
      throw error;
    }
  },

  // Update idea by ID
  updateIdea: async (
    id: string,
    data: CreateIdeaData,
  ): Promise<CreateIdeaResponse> => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid idea ID");
      }
      const response = await axiosInstance.put<CreateIdeaResponse>(
        `/ideas/${id}`,
        data,
      );
      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.updateIdea");
      throw error;
    }
  },

  // Create new idea
  createIdea: async (data: CreateIdeaData): Promise<CreateIdeaResponse> => {
    try {
      const response = await axiosInstance.post<CreateIdeaResponse>(
        "/ideas",
        data,
      );
      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.createIdea");
      throw error;
    }
  },

  // Get all ideas
  getAllIdeas: async (
    params?: Record<string, string>,
  ): Promise<GetIdeasResponse> => {
    try {
      const response = await axiosInstance.get<GetIdeasResponse>("/ideas", {
        params,
      });

      if (response.data.data && !validateIdeas(response.data.data)) {
        console.warn(
          "Received malformed ideas data, filtering invalid entries",
        );
        response.data.data = (response.data.data as unknown[]).filter(
          validateIdea,
        ) as Idea[];
      }

      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.getAllIdeas");
      throw error;
    }
  },

  // Get top N ideas (by votes)
  getTopIdeas: async (limit?: number): Promise<GetIdeasResponse> => {
    try {
      const params = limit !== undefined ? { limit } : {};
      const response = await axiosInstance.get<GetIdeasResponse>(`/ideas/top`, {
        params,
      });

      if (response.data.data && !validateIdeas(response.data.data)) {
        console.warn(
          "Received malformed top ideas data, filtering invalid entries",
        );
        response.data.data = (response.data.data as unknown[]).filter(
          validateIdea,
        ) as Idea[];
      }

      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.getTopIdeas");
      throw error;
    }
  },

  // Get single idea by ID
  getIdea: async (id: string): Promise<GetIdeaResponse> => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid idea ID");
      }
      const response = await axiosInstance.get<GetIdeaResponse>(`/ideas/${id}`);

      if (response.data.data && !validateIdea(response.data.data)) {
        console.warn("Received malformed idea data");
      }

      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.getIdea");
      throw error;
    }
  },

  // Get user's ideas
  getUserIdeas: async (): Promise<GetIdeasResponse> => {
    try {
      const response = await axiosInstance.get<GetIdeasResponse>("/user/ideas");

      if (response.data.data && !validateIdeas(response.data.data)) {
        console.warn(
          "Received malformed user ideas data, filtering invalid entries",
        );
        response.data.data = (response.data.data as unknown[]).filter(
          validateIdea,
        ) as Idea[];
      }

      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.getUserIdeas");
      throw error;
    }
  },

  // Get user's bookmarked ideas
  getUserBookmarks: async (): Promise<GetIdeasResponse> => {
    try {
      const response =
        await axiosInstance.get<GetIdeasResponse>("/user/bookmarks");

      if (response.data.data && !validateIdeas(response.data.data)) {
        console.warn(
          "Received malformed bookmarks data, filtering invalid entries",
        );
        response.data.data = (response.data.data as unknown[]).filter(
          validateIdea,
        ) as Idea[];
      }

      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.getUserBookmarks");
      throw error;
    }
  },

  // Toggle vote on an idea
  toggleVote: async (
    id: string,
  ): Promise<{
    status: number;
    message: string;
    data?: { voted: boolean };
  }> => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid idea ID");
      }
      const response = await axiosInstance.post(`/ideas/${id}/vote`);
      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.toggleVote");
      throw error;
    }
  },

  // Toggle bookmark on an idea
  toggleBookmark: async (
    id: string,
  ): Promise<{
    status: number;
    message: string;
    data?: { bookmarked: boolean };
  }> => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid idea ID");
      }
      const response = await axiosInstance.post(`/ideas/${id}/bookmark`);
      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.toggleBookmark");
      throw error;
    }
  },

  // Refine idea with AI
  refineIdea: async (
    id: string,
  ): Promise<{
    status: number;
    message: string;
    data?: Idea;
  }> => {
    try {
      if (!id || typeof id !== "string") {
        throw new Error("Invalid idea ID");
      }
      const response = await axiosInstance.post(`/ideas/${id}/refine`);
      return response.data;
    } catch (error) {
      logError(error, "ideaAPI.refineIdea");
      throw error;
    }
  },
};

export default ideaAPI;