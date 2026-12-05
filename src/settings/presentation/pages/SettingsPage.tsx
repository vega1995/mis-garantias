import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { usePurchases, usePurchaseMutation } from '@/products/presentation/hooks/use-purchases';
import { Action, Card, Choices, Copy, Eyebrow, Page, QueryFeedback, Title, ToggleRow, ui } from '@/shared/presentation/components/guarantee-ui';
import { Sheet } from '@/shared/presentation/components/Sheet';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { useAppServices } from '@/shared/presentation/providers/app-provider';
import { useNotice } from '@/shared/presentation/stores/notice.store';
import { formatMoney } from '@/shared/presentation/utils/format';
import { useSettings, useSettingsMutation } from '../hooks/use-settings';

const currencies = ['CLP', 'USD', 'EUR', 'MXN'].map((value) => ({ value, label: value }));
const themes = [{ value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }] as const;
const durations = [6, 12, 24, 36].map((value) => ({ value, label: `${value} meses` }));

export function SettingsPage() {
  const { palette, dark } = useGuaranteeTheme();
  const settings = useSettings();
  const purchases = usePurchases();
  const update = useSettingsMutation();
  const reset = usePurchaseMutation('resetExamples');
  const restore = usePurchaseMutation('restore');
  const services = useAppServices();
  const flash = useNotice((state) => state.show);
  const [confirmation, setConfirmation] = useState<{ action: 'reset' } | { action: 'restore'; contents: string }>();
  const [exporting, setExporting] = useState(false);
  const preferences = settings.data;
  const row = { padding: 14, gap: 9 };
  const divider = { borderBottomColor: palette.line, borderBottomWidth: 1 };
  const writing = reset.isPending || restore.isPending;
  const onUpdate: typeof update.mutate = (changes) => update.mutate(changes, {
    onError: () => flash('No se pudieron guardar los ajustes.'),
  });

  async function download() {
    setExporting(true);
    try {
      const data = await services.purchases.backup();
      await services.documents.shareFile(`garantias-respaldo-${purchases.today}.json`, data, 'application/json');
      flash(`Respaldo exportado · ${purchases.rows.length} compras`);
    } catch {
      flash('No se pudo crear el respaldo.');
    } finally {
      setExporting(false);
    }
  }

  async function pickBackup() {
    try {
      const contents = await services.documents.readBackup();
      if (contents !== undefined) setConfirmation({ action: 'restore', contents });
    } catch {
      flash('No se pudo abrir el respaldo.');
    }
  }

  async function confirm() {
    if (!confirmation) return;
    try {
      if (confirmation.action === 'reset') {
        await reset.mutateAsync([]);
        flash('Datos de ejemplo restaurados');
      } else {
        await restore.mutateAsync([confirmation.contents]);
        flash('Respaldo restaurado');
      }
      setConfirmation(undefined);
    } catch {
      setConfirmation(undefined);
      flash(confirmation.action === 'restore' ? 'Archivo JSON no válido' : 'No se pudieron restaurar los ejemplos.');
    }
  }

  return (
    <Page gap={20} tabs>
      <Title>Ajustes</Title>
      {preferences ? (
        <>
          <View style={{ gap: 10 }}>
            <Eyebrow>Preferencias</Eyebrow>
            <Card>
              <View style={[row, divider]}>
                <View style={ui.between}><Copy face="medium">Moneda</Copy>
                  <Copy face="mono" size={12} color={palette.muted}>{formatMoney(129999000, preferences.currency)}</Copy>
                </View>
                <Choices choices={currencies} value={preferences.currency} variant="segment" onChange={(currency) => onUpdate({ currency })} />
              </View>
              <View style={row}>
                <Copy face="medium">Tema</Copy>
                <Choices choices={themes} value={dark ? 'dark' : 'light'}
                  variant="segment" onChange={(theme) => onUpdate({ theme })} />
              </View>
            </Card>
          </View>
          <View style={{ gap: 10 }}>
            <Eyebrow>Nuevas compras</Eyebrow>
            <Card style={{ overflow: 'hidden' }}>
              <View style={[row, divider]}>
                <Copy face="medium">Garantía por defecto</Copy>
                <Choices choices={durations} value={preferences.defaultWarrantyMonths ?? 12}
                  variant="segment" onChange={(defaultWarrantyMonths) => onUpdate({ defaultWarrantyMonths })} />
              </View>
              {[30, 7].map((days) => {
                const active = preferences.reminderOffsetsDays.includes(days);
                return <ToggleRow key={days} label={`Avisar ${days} días antes`} detail="Antes de que venza la garantía"
                  value={active} onChange={() => {
                    if (!update.isPending) onUpdate({ reminderOffsetsDays: active
                      ? preferences.reminderOffsetsDays.filter((offset) => offset !== days) : [...preferences.reminderOffsetsDays, days] });
                  }} />;
              })}
            </Card>
          </View>
          <View style={{ gap: 10 }}>
            <Eyebrow>Tus datos</Eyebrow>
            <Card>
              <Pressable accessibilityRole="button" disabled={exporting || !purchases.data} onPress={() => void download()}
                style={[ui.between, row, divider]}>
                <Copy>Crear respaldo</Copy><Copy face="mono" size={12} color={palette.muted}>{purchases.rows.length} compras</Copy>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => void pickBackup()} style={[row, divider]}>
                <Copy>Restaurar respaldo…</Copy>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setConfirmation({ action: 'reset' })} style={row}>
                <Copy color={palette.red}>Restaurar datos de ejemplo</Copy>
              </Pressable>
            </Card>
          </View>
        </>
      ) : <QueryFeedback error={settings.isError} retry={() => void settings.refetch()} />}
      {confirmation && <Sheet title={confirmation.action === 'restore' ? 'Restaurar respaldo' : 'Restaurar datos de ejemplo'}
        onClose={() => { if (!writing) setConfirmation(undefined); }}>
        <Copy color={palette.text}>Se reemplazarán las compras guardadas en este dispositivo.</Copy>
        <Action label="Restaurar" onPress={() => void confirm()} disabled={writing} />
        <Action kind="link" label="Cancelar" onPress={() => setConfirmation(undefined)} disabled={writing} />
      </Sheet>}
    </Page>
  );
}
