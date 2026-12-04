// Define las operaciones de persistencia de garantías.
// Permite consultar todas las garantías asociadas a un producto.

import type { Warranty } from '../entities/warranty.ts';

export interface WarrantyRepository {
  findById(id: Warranty['id']): Promise<Warranty | undefined>;
  findAll(): Promise<Warranty[]>;
  findByProductId(productId: Warranty['productId']): Promise<Warranty[]>;
  save(warranty: Warranty): Promise<void>;
  deleteById(id: Warranty['id']): Promise<void>;
}
