import api from "./axiosInstance";

// Get all products with search, filters and pagination
export const getProducts = async (params = {}) => {
  const response = await api.get("/products/", {
    params,
  });

  return response.data;
};

// Get product by ID
export const getProductById = async (id) => {
  const response = await api.get(`/products/${id}`);

  return response.data;
};

// Create product
export const createProduct = async (productData) => {
  const response = await api.post(
    "/products/",
    productData
  );

  return response.data;
};

// Update product
export const updateProduct = async (id, productData) => {
  const response = await api.put(
    `/products/${id}`,
    productData
  );

  return response.data;
};

// Activate or deactivate product
export const updateProductStatus = async (id, isActive) => {
  const response = await api.patch(
    `/products/${id}/status`,
    {
      is_active: isActive,
    }
  );

  return response.data;
};