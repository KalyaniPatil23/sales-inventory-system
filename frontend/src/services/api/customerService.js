
import api from "./axiosInstance";

// Get customers with search and pagination
export const getCustomers = async (params = {}) => {
  const response = await api.get("/customers/", {
    params,
  });

  return response.data;
};

// Get customer by ID
export const getCustomerById = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data;
};

// Create customer
export const createCustomer = async (customerData) => {
  const response = await api.post(
    "/customers/",
    customerData
  );

  return response.data;
};

// Update customer
export const updateCustomer = async (id, customerData) => {
  const response = await api.put(
    `/customers/${id}`,
    customerData
  );

  return response.data;
};
