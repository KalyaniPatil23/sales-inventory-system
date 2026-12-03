
import api from "./axiosInstance";

// Fetch dashboard summary from FastAPI
export const getDashboardSummary = async () => {
  const response = await api.get("/dashboard/summary");
  return response.data;
};
