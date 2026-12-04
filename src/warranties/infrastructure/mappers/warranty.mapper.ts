import type { Warranty } from '../../domain/entities/warranty.ts';

export type WarrantyRow = {
  id: string;
  product_id: string;
  type: Warranty['type'];
  provider: string;
  duration_months: number;
  start_date: string;
  end_date: string;
  policy_number: string | null;
  coverage: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  is_archived: 0 | 1;
  created_at: string;
  updated_at: string;
};

export const WarrantyMapper = {
  toDomain(row: WarrantyRow): Warranty {
    return {
      id: row.id,
      productId: row.product_id,
      type: row.type,
      provider: row.provider,
      durationMonths: row.duration_months,
      startDate: row.start_date,
      endDate: row.end_date,
      policyNumber: row.policy_number ?? undefined,
      coverage: row.coverage ?? undefined,
      contactPhone: row.contact_phone ?? undefined,
      contactEmail: row.contact_email ?? undefined,
      isArchived: row.is_archived === 1,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },

  toRow(warranty: Warranty): WarrantyRow {
    return {
      id: warranty.id,
      product_id: warranty.productId,
      type: warranty.type,
      provider: warranty.provider,
      duration_months: warranty.durationMonths,
      start_date: warranty.startDate,
      end_date: warranty.endDate,
      policy_number: warranty.policyNumber ?? null,
      coverage: warranty.coverage ?? null,
      contact_phone: warranty.contactPhone ?? null,
      contact_email: warranty.contactEmail ?? null,
      is_archived: warranty.isArchived ? 1 : 0,
      created_at: warranty.createdAt,
      updated_at: warranty.updatedAt,
    };
  },
};
