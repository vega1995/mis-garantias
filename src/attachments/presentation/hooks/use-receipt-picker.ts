import * as ImagePicker from 'expo-image-picker';
import type { Receipt } from '@/products/application/use-cases/manage-purchases.use-case';

export async function pickReceipt(camera = false): Promise<Receipt | undefined> {
  if (camera) {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) throw new Error('Permite el acceso a la cámara para tomar una foto.');
  }
  const open = camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  const result = await open({ mediaTypes: ['images'], quality: 0.7, base64: true });
  if (result.canceled) return;
  const photo = result.assets[0];
  if (!photo.base64) throw new Error('No se pudo leer la imagen seleccionada.');
  const mimeType = photo.mimeType === 'image/png' && photo.base64.startsWith('iVBOR') ? 'image/png' : 'image/jpeg';
  return {
    fileName: photo.fileName ?? 'Recibo.jpg', mimeType,
    fileUri: `data:${mimeType};base64,${photo.base64}`, sizeBytes: Math.floor(photo.base64.replace(/=+$/, '').length * 3 / 4),
  };
}
