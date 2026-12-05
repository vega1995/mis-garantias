import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { pickReceipt } from '@/attachments/presentation/hooks/use-receipt-picker';
import type { Receipt } from '@/products/application/use-cases/manage-purchases.use-case';
import { defaultSettings, useSettings } from '@/settings/presentation/hooks/use-settings';
import { addMonths, dateTime } from '@/shared/domain/value-objects/iso-date';
import { Action, Card, Choices, Copy, Field, Page, QueryFeedback, Title, ui } from '@/shared/presentation/components/guarantee-ui';
import { useGuaranteeTheme } from '@/shared/presentation/constants/guarantee-theme';
import { useNotice } from '@/shared/presentation/stores/notice.store';
import { formatDate } from '@/shared/presentation/utils/format';
import { ReceiptCapture, type Sample } from '../components/ReceiptCapture';
import { exampleReceipt } from '../constants/purchase-examples';
import { usePurchaseMutation, usePurchases } from '../hooks/use-purchases';

const months = [6, 12, 24, 36].map((value) => ({ value, label: `${value}m` }));
const fields = [
  ['name', 'Producto', 'Ej. Hervidor eléctrico'], ['store', 'Tienda', 'Ej. Falabella'],
  ['date', 'Fecha de compra', 'AAAA-MM-DD'], ['price', 'Precio', '0'],
] as const;

type Draft = { name: string; store: string; date: string; price: string; category: string; months: number };
type FieldKey = keyof Draft;
type Errors = Partial<Record<FieldKey, string>>;

function isCalendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  try {
    dateTime(value);
    return true;
  } catch {
    return false;
  }
}

export function NewPurchasePage() {
  const { palette } = useGuaranteeTheme();
  const purchases = usePurchases();
  const settings = useSettings();
  const preferences = settings.data ?? defaultSettings;
  const register = usePurchaseMutation('register');
  const flash = useNotice((state) => state.show);
  const [stage, setStage] = useState<'source' | 'form' | 'camera' | 'gallery' | 'reading'>('source');
  const [draft, setDraft] = useState<Draft>({
    name: '', store: '', date: purchases.today, price: '', category: '', months: defaultSettings.defaultWarrantyMonths,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [sample, setSample] = useState<Sample>();
  const [detected, setDetected] = useState<readonly FieldKey[]>([]);
  const [receipt, setReceipt] = useState<Receipt>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = () => router.canGoBack() ? router.back() : router.replace('/');

  function setField<K extends FieldKey>(key: K, value: Draft[K]) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setDetected((previous) => previous.filter((field) => field !== key));
  }

  function startForm(initial: Partial<Draft> = {}, attached?: Receipt, found: readonly FieldKey[] = []) {
    setDraft({
      name: '', store: '', date: purchases.today, price: '', category: '',
      months: preferences.defaultWarrantyMonths ?? 12, ...initial,
    });
    setReceipt(attached);
    setDetected(found);
    setErrors({});
    setStage('form');
  }

  function read(source: Sample) {
    setSample(source);
    setStage('reading');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      startForm({ store: source.store, date: source.date, price: String(source.total) }, exampleReceipt, ['store', 'date', 'price']);
    }, 1700);
  }

  async function choosePhoto() {
    try {
      const photo = await pickReceipt(stage === 'camera' && Platform.OS !== 'web');
      if (photo) startForm({}, photo);
    } catch (error) {
      flash(error instanceof Error ? error.message : 'No se pudo abrir la foto.');
    }
  }

  async function save() {
    const messages: Errors = {};
    const amount = Math.round(Number(draft.price.trim().replace(',', '.')) * 100);
    if (draft.name.trim().length < 2) messages.name = 'Escribe el nombre del producto';
    if (!draft.store.trim()) messages.store = 'Indica la tienda';
    if (!isCalendarDate(draft.date)) messages.date = 'Fecha inválida';
    else if (draft.date > purchases.today) messages.date = 'La fecha no puede ser futura';
    if (!Number.isSafeInteger(amount) || amount <= 0) messages.price = 'El precio debe ser mayor a 0';
    if (!draft.category) messages.category = 'Elige una categoría';
    setErrors(messages);
    if (Object.keys(messages).length) return;
    try {
      const product = await register.mutateAsync([{
        name: draft.name, store: draft.store, date: draft.date, amountCents: amount,
        categoryId: draft.category, months: draft.months, offsets: preferences.reminderOffsetsDays,
        currency: preferences.currency, receipt,
      }, purchases.today]);
      router.replace({ pathname: '/compra/[id]', params: { id: product.id } });
      flash(`Compra guardada · vence el ${formatDate(addMonths(draft.date, draft.months))}`);
    } catch {
      flash('No se pudo guardar la compra.');
    }
  }

  if (stage === 'camera' || stage === 'gallery' || stage === 'reading') return (
    <ReceiptCapture mode={stage} sample={sample} back={() => setStage('source')} read={read} choosePhoto={() => void choosePhoto()} />
  );

  if (stage === 'source') return (
    <Page top={6} gap={18}>
      <View style={ui.between}>
        <Title size={28}>Nueva compra</Title>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" onPress={close} style={[ui.center, {
          width: 36, height: 36, borderRadius: 18, backgroundColor: palette.track,
        }]}><Copy size={16}>✕</Copy></Pressable>
      </View>
      <Copy color={palette.text}>Toma una foto del recibo y la leemos por ti: tienda, fecha y total.</Copy>
      <Pressable accessibilityRole="button" onPress={() => setStage('camera')} style={{
        borderRadius: 20, paddingVertical: 22, paddingHorizontal: 18, backgroundColor: palette.primary, gap: 4,
      }}>
        <Copy face="subheading" size={19} color={palette.onPrimary}>Cámara</Copy>
        <Copy size={13} color={palette.onPrimaryMuted}>Fotografía el recibo ahora</Copy>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setStage('gallery')} style={{
        borderRadius: 20, paddingVertical: 22, paddingHorizontal: 18, backgroundColor: palette.card,
        borderColor: palette.border, borderWidth: 1, gap: 4,
      }}>
        <Copy face="subheading" size={19}>Galería</Copy>
        <Copy size={13} color={palette.muted}>Elige una foto guardada</Copy>
      </Pressable>
      <Action kind="link" label="Ingresar a mano, sin recibo" onPress={() => startForm()} />
    </Page>
  );

  const categoryOptions = purchases.data?.categories.map((category) => ({ value: category.id, label: category.name }));
  return (
    <Page top={2}>
      <View style={ui.between}>
        <Action kind="link" label="Cancelar" onPress={close} />
        <Copy accessibilityRole="header" face="subheading" size={17}>Registrar compra</Copy><View style={{ width: 60 }} />
      </View>
      {!!detected.length && <Copy size={13} color={palette.green} style={{
        borderRadius: 14, backgroundColor: palette.greenSoft, paddingVertical: 11, paddingHorizontal: 13,
      }}>Detectamos tienda, fecha y total en el recibo. Revisa y completa el producto.</Copy>}
      {receipt && !receipt.fileUri.startsWith('sample:') && <Card style={{ padding: 11 }}>
        <Copy size={13} color={palette.green}>Recibo adjunto. Completa los datos de la compra.</Copy>
      </Card>}
      {fields.map(([key, label, placeholder]) => (
        <Field key={key} label={label} placeholder={placeholder} value={draft[key]} error={errors[key]}
          maxLength={key === 'date' ? 10 : key === 'price' ? 15 : 120}
          inputMode={key === 'price' ? 'decimal' : 'text'}
          onChangeText={(value) => setField(key, value)} autoCapitalize={key === 'name' || key === 'store' ? 'sentences' : 'none'}
          accessory={detected.includes(key) ? <Copy size={10} face="monoMedium" color={palette.green}>DETECTADO</Copy> : undefined} />
      ))}
      <View style={{ gap: 8 }}>
        <Copy face="medium" size={13} color={palette.text}>Categoría</Copy>
        {categoryOptions ? <Choices choices={categoryOptions} value={draft.category} onChange={(value) => setField('category', value)} />
          : <QueryFeedback error={purchases.isError} retry={() => void purchases.refetch()} />}
        {errors.category && <Copy size={12} color={palette.red}>{errors.category}</Copy>}
      </View>
      <View style={{ gap: 8 }}>
        <Copy face="medium" size={13} color={palette.text}>Meses de garantía</Copy>
        <View style={ui.between}>
          <Action kind="outline" label="−" onPress={() => setField('months', Math.max(0, draft.months - 1))} style={{ width: 44 }} />
          <Copy face="monoMedium" size={22}>{draft.months} <Copy size={13} color={palette.muted}>meses</Copy></Copy>
          <Action kind="outline" label="+" onPress={() => setField('months', Math.min(120, draft.months + 1))} style={{ width: 44 }} />
        </View>
        <Choices variant="square" choices={months} value={draft.months} onChange={(value) => setField('months', value)} />
        <Copy face="mono" size={12} color={palette.muted}>
          {isCalendarDate(draft.date) ? `Cubierta hasta el ${formatDate(addMonths(draft.date, draft.months))}` :
            'Indica la fecha para calcular el vencimiento'}
        </Copy>
      </View>
      <Action label="Guardar compra" onPress={() => void save()} disabled={register.isPending || !categoryOptions || !settings.data} style={{ marginTop: 6 }} />
    </Page>
  );
}
