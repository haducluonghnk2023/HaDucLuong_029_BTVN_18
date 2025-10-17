import { Product } from "../types/product.interface";
import { axiosInstance } from "../utils/axios-instance"

export const getAllProducts = async (): Promise<Product[]> => {
  const res = await axiosInstance.get("/products/all");
  return res.data.data.map((p: any) => ({
    id: p.id.toString(),
    name: p.productName,
    price: p.price,
    images: p.images ?? [], 
  }));
};

export const getProductById = async (id: string): Promise<Product> => {
  const res = await axiosInstance.get(`/products/${id}`);
  const p = res.data.data;

  return {
    id: p.id.toString(),
    name: p.productName,
    price: p.price,
    description: p.description,
    images: p.images ?? [],
  };
};


