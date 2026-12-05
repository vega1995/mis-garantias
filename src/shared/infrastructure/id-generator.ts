import type { IdGenerator } from '@/shared/domain/id-generator';

export const deviceIdGenerator: IdGenerator = {
  generate: () => globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`,
};
