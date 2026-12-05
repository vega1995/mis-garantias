import type { PurchaseStatus } from '@/products/presentation/hooks/use-purchases';
import { Copy } from '@/shared/presentation/components/guarantee-ui';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';

export const warrantyLabels = { active: 'Vigente', expiring: 'Por vencer', expired: 'Vencida', none: 'Sin garantía' };

export function WarrantyBadge({ status, large }: { status: PurchaseStatus; large?: boolean }) {
  const { palette } = useGuaranteeTheme();
  const colors = {
    active: [palette.green, palette.greenSoft], expiring: [palette.amber, palette.amberSoft],
    expired: [palette.red, palette.redSoft], none: [palette.muted, palette.chip],
  };
  const [color, backgroundColor] = colors[status];
  return <Copy size={large ? 12 : 11} face="monoMedium" color={color} style={{
    alignSelf: 'flex-start', backgroundColor, borderRadius: 6, paddingHorizontal: large ? 8 : 7, paddingVertical: large ? 4 : 3,
  }}>{warrantyLabels[status]}</Copy>;
}
