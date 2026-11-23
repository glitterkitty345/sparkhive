import axiosInstance from "../axios";

export interface QuestionSponsor {
  sponsorName: string;
  sponsorLogoUrl?: string;
  sponsorWebsite?: string;
}

export interface TopSolution {
  _id: string;
  title: string;
  author: { username: string; imageUrl?: string };
  voteCount: number;
}

export interface Question {
  _id: string;
  title: string;
  slug: string;
  author: { _id: string; username: string; email: string; imageUrl?: string };
  sponsorName: string;
  sponsorLogoUrl?: string;
  sponsorWebsite?: string;
  category: string;
  subcategory?: string;
  problemDescription: string;
  constraints: string[];
  timeHorizon?: string;
  futureApplications?: string;
  status: string;
  closingDate?: string;
  featured: boolean;
  displayOrder: number;
  solutionCount: number;
  topSolutions?: TopSolution[];
  isSolutionSubmitted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export function isQuestionClosed(question?: Pick<Question, "status" | "closingDate"> | null): boolean {
  if (!question) return false;

  const status = String(question.status || "").toLowerCase();
  const isClosedByStatus = status === "closed" || status === "archived";

  if (isClosedByStatus) return true;

  if (!question.closingDate) return false;

  return new Date(question.closingDate).getTime() <= Date.now();
}

export interface Solution {
  _id: string;
  question: string;
  author: { _id?: string; username: string; imageUrl?: string };
  title: string;
  body: string;
  reasoning?: string;
  references?: string;
  domain?: string;
  anonymous: boolean;
  pinned: boolean;
  voteCount: number;
  hasVoted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionData {
  title: string;
  sponsorName: string;
  sponsorLogoUrl?: string;
  sponsorWebsite?: string;
  category: string;
  subcategory: string;
  problemDescription: string;
  constraints?: string[];
  timeHorizon?: string;
  futureApplications?: string;
  closingDate?: string;
}

export interface CreateSolutionData {
  title: string;
  body: string;
  reasoning?: string;
  references?: string;
  domain?: string;
  anonymous?: boolean;
}

export interface PaginatedResponse<T> {
  status: number;
  message: string;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export const questionsFundAPI = {
  // Public endpoints
  getQuestions: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    subcategory?: string;
  }): Promise<PaginatedResponse<Question>> => {
    const response = await axiosInstance.get<PaginatedResponse<Question>>(
      "/questions-fund",
      { params }
    );
    return response.data;
  },

  getQuestionBySlug: async (
    slug: string
  ): Promise<{ status: number; message: string; data: Question }> => {
    const response = await axiosInstance.get(`/questions-fund/${slug}`);
    return response.data;
  },

  // Partner endpoints
  getMyQuestions: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Question>> => {
    const response = await axiosInstance.get<PaginatedResponse<Question>>(
      "/questions-fund/my-questions",
      { params }
    );
    return response.data;
  },

  submitQuestion: async (
    data: CreateQuestionData
  ): Promise<{ status: number; message: string; data: Question }> => {
    const response = await axiosInstance.post("/questions-fund", data);
    return response.data;
  },

  updateQuestion: async (
    id: string,
    data: Partial<CreateQuestionData>
  ): Promise<{ status: number; message: string; data: Question }> => {
    const response = await axiosInstance.put(`/questions-fund/${id}`, data);
    return response.data;
  },

  deleteQuestion: async (
    id: string
  ): Promise<{ status: number; message: string }> => {
    const response = await axiosInstance.delete(`/questions-fund/${id}`);
    return response.data;
  },

  // Solution endpoints
  getSolutions: async (
    slug: string,
    params?: { page?: number; limit?: number; sort?: "top" | "newest" }
  ): Promise<PaginatedResponse<Solution>> => {
    const response = await axiosInstance.get<PaginatedResponse<Solution>>(
      `/questions-fund/${slug}/solutions`,
      { params }
    );
    return response.data;
  },

  submitSolution: async (
    slug: string,
    data: CreateSolutionData
  ): Promise<{ status: number; message: string; data: Solution }> => {
    const response = await axiosInstance.post(
      `/questions-fund/${slug}/solutions`,
      data
    );
    return response.data;
  },

  voteSolution: async (
    solutionId: string
  ): Promise<{ status: number; message: string; data: { voted: boolean } }> => {
    const response = await axiosInstance.post(
      `/questions-fund/solutions/${solutionId}/vote`
    );
    return response.data;
  },

  uploadSponsorLogo: async (
    file: File
  ): Promise<{ message: string; url: string }> => {
    const formData = new FormData();
    formData.append("logo", file);
    const response = await axiosInstance.post("/upload/sponsor-logo", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },
};
