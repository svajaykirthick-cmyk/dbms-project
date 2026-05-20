import api from './axios';

export const inventoryService = {
  getAllProducts: async () => {
    const response = await api.get('/products');
    return response;
  },
  
  createProduct: async (data) => {
    const response = await api.post('/products', data);
    return response;
  },
  
  updateProduct: async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    return response;
  },
  
  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response;
  }
};
