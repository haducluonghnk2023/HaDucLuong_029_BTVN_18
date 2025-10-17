import { axiosInstance } from "../utils/axios-instance";

export const addToCart = async (productId: number, quantity: number = 1) => {
  const res = await axiosInstance.post(
    "https://nest-api-public.ixe-agent.io.vn/api/v1/carts/add",
    {
      productId,
      quantity,
    }
  );
  return res.data.data;
};

export const getUserCart = async () => {
  const res = await axiosInstance.get(
    "https://nest-api-public.ixe-agent.io.vn/api/v1/carts"
  );
  return res.data.data;
};

export const removeCartItem = async (itemId: number) => {
  const res = await axiosInstance.delete(
    `https://nest-api-public.ixe-agent.io.vn/api/v1/carts/items/${itemId}`
  );
  return res.data;
};

export const clearCart = async () => {
  const res = await axiosInstance.delete(
    "https://nest-api-public.ixe-agent.io.vn/api/v1/carts/clear"
  );
  return res.data;
};

export const updateCartItem = async (itemId: number, quantity: number) => {
  const res = await axiosInstance.put(
    `https://nest-api-public.ixe-agent.io.vn/api/v1/carts/items/${itemId}`,
    { quantity }
  );
  return res.data.data;
};
