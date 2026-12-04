// Define las operaciones de persistencia de productos.
// Permite consultar productos por su categoría o tienda de compra.

import type { Product } from '../entities/product.ts';

export interface ProductRepository {
  findById(id: Product['id']): Promise<Product | undefined>;
  findAll(): Promise<Product[]>;
  findByCategoryId(categoryId: Product['categoryId']): Promise<Product[]>;
  findByStoreId(storeId: NonNullable<Product['storeId']>): Promise<Product[]>;
  save(product: Product): Promise<void>;

  /** Elimina el producto y los registros dependientes de forma atómica, según la regla de borrado del dominio. */
  deleteById(id: Product['id']): Promise<void>;
}
