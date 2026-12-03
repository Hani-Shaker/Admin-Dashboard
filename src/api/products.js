
import api from "./axios";

// 1. Get all products with pagination and filters
export const getProducts = async (params = {}) => {
  const { data } = await api.get("/products", { params });
  return data;
};

// 2. Advanced product search
export const searchProducts = async (params = {}) => {
  const { data } = await api.get("/products/search", { params });
  return data;
};

// 3. Get one product by ID
export const getProductById = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

// 4. Create a new product
export const createProduct = async (formData) => {
  const { data } = await api.post("/products", formData);
  return data;
};

// 5. Update an existing product
export const updateProduct = async (id, formData) => {
  const { data } = await api.patch(
    `/products/update/${id}`,
    formData
  );
  return data;
};

// 6. Delete a product
export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/products/${id}`);
  return data;
};
