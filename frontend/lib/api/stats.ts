import axiosInstance from "../axios";
import { logError } from "../errors";

export interface PlatformStats {
  totalIdeas: number;
  totalCreators: number;
  totalUpvotes: number;
  weeklyIdeas: number;
}

export interface GetStatsResponse {
  status: number;
  message: string;
  data?: PlatformStats;
}

const statsAPI = {
  /**
   * Fetch platform-wide statistics (public, no auth required)
   */
  getPlatformStats: async (): Promise<GetStatsResponse> => {
    try {
      const response = await axiosInstance.get<GetStatsResponse>("/stats");
      return response.data;
    } catch (error) {
      logError(error, "statsAPI.getPlatformStats");
      return {
        status: 500,
        message: "Failed to fetch platform stats",
      };
    }
  },
};

export default statsAPI;