import type { LineGroup } from '@/types/line';

export const TPR_LINES = Array.from(
  { length: 60 },
  (_, i) => `T${String(i + 1).padStart(2, '0')}`,
);
export const DIRBON_LINES = Array.from(
  { length: 20 },
  (_, i) => `D${String(i + 1).padStart(2, '0')}`,
);

export const LINE_GROUPS = [
  { value: 'TPR', items: TPR_LINES },
  { value: 'Dirbon', items: DIRBON_LINES },
] as const satisfies LineGroup[];
