import Dexie, { type Table } from 'dexie';
import type { Product, Sale, StockMovement, CompanyInfo } from '../types';

export class FreshManagerDB extends Dexie {
  products!: Table<Product>;
  sales!: Table<Sale>;
  movements!: Table<StockMovement>;
  settings!: Table<CompanyInfo>;

  constructor() {
    super('FreshManagerDB');
    this.version(1).stores({
      products: 'id, name, type, quantity, minStock, createdAt',
      sales: 'id, productId, productName, timestamp',
      movements: 'id, productId, type, timestamp',
      settings: 'id, updatedAt',
    });
  }
}

export const localDb = new FreshManagerDB();
