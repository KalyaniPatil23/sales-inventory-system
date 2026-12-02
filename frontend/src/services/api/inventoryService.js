
import api from "./axiosInstance";

// 1. Get inventory with search, filtering and pagination
export const getInventory = async (params = {}) => {
  const response = await api.get("/inventory/", {
    params,
  });

  return response.data;
};

// 2. Get inventory details by ID
export const getInventoryById = async (id) => {
  const response = await api.get(`/inventory/${id}`);

  return response.data;
};

// 3. Initialize inventory for a product
export const createInventory = async (inventoryData) => {
  const response = await api.post("/inventory/", inventoryData);

  return response.data;
};

// 4. Increase or decrease stock
export const adjustInventory = async (id, adjustment) => {
  const response = await api.patch(
    `/inventory/${id}/adjust`,
    { adjustment }
  );

  return response.data;
};

// 5. Update reorder level
export const updateReorderLevel = async (id, reorderLevel) => {
  const response = await api.patch(
    `/inventory/${id}/reorder-level`,
    { reorder_level: reorderLevel }
  );

  return response.data;
};
