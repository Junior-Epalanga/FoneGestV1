export type ProductType = 'marisco' | 'peixe' | 'carne';

export interface Product {
  id: string;
  name: string;
  type: ProductType;
  quantity: number;
  weight: number;
  price: number;
  priceBox?: number;
  minStock: number;
  canBeSoldByBox?: boolean;
  createdAt: number;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  saleUnit: 'unid' | 'caixa' | 'retalho';
  totalPrice: number;
  deliveryFee: number;
  deliveryCost: number;
  grandTotal: number;
  timestamp: number;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'in' | 'out';
  quantity: number;
  reason: string;
  timestamp: number;
}

export interface CompanyInfo {
  id?: string;
  name: string;
  nif?: string;
  address?: string;
  phone?: string;
  updatedAt: number;
}

export type StorageMode = 'firebase' | 'local';
