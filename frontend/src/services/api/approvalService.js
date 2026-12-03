
import api from "./axiosInstance";

// Get all pending approval requests
export const getPendingApprovals = async () => {
  const response = await api.get("/approvals/pending");
  return response.data;
};

// Approve sales order
export const approveSalesOrder = async (approvalId) => {
  const response = await api.put(
    `/approvals/${approvalId}/approve`
  );

  return response.data;
};

// Reject sales order
export const rejectSalesOrder = async (approvalId) => {
  const response = await api.put(
    `/approvals/${approvalId}/reject`
  );

  return response.data;
};
