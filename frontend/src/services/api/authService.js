
import api from "./axiosInstance";

// Login user and receive JWT access token
export const loginUser = async (credentials) => {
  const response = await api.post(
    "/auth/login",
    credentials
  );

  return response.data;
};

// Get currently logged-in user details
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  return response.data;
};
