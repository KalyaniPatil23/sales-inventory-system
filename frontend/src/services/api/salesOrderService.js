
import api from "./axiosInstance";

// 1. Get all sales orders with search, filter and pagination
export const getSalesOrders = async (params = {}) => {
  const response = await api.get("/orders/", {
    params,
  });

  return response.data;
};

// 2. Get sales order details by ID
export const getSalesOrderById = async (id) => {
  const response = await api.get(`/orders/${id}`);

  return response.data;
};

// 3. Create sales order
export const createSalesOrder = async (orderData) => {
  const response = await api.post("/orders/", orderData);

  return response.data;
};
