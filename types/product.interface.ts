export interface Product {
    id:string;
    name :string;
    price:number;
    description?:string;
    images: { id: number; url: string }[];
}

export type ProductCardProps = {
  item: Product;
};

export type CartItemType = {
  id: number;
  productId: number;
  productName: string;
  productCode: string;
  price: number;
  priceFull?: string;
  quantity: number;
  totalPrice: number;
  totalPriceFull?: string;
  productImage?: string;
};

export type AddToCartPayload = {
  productId: number;
  quantity: number;
};