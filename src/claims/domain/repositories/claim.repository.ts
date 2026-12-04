// Define las operaciones de persistencia de reclamos.
// Permite consultar el historial de reclamos de una garantía.

import type { Claim } from '../entities/claim.ts';

export interface ClaimRepository {
  findById(id: Claim['id']): Promise<Claim | undefined>;
  findAll(): Promise<Claim[]>;
  findByWarrantyId(warrantyId: Claim['warrantyId']): Promise<Claim[]>;
  save(claim: Claim): Promise<void>;
  deleteById(id: Claim['id']): Promise<void>;
}
