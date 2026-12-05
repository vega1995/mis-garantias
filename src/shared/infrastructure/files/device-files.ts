import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export async function readBackup(): Promise<string | undefined> {
  const result = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'] });
  if (!result.canceled) return new File(result.assets[0].uri).text();
}

export async function shareFile(name: string, contents: string | Uint8Array, mimeType: string) {
  if (!await Sharing.isAvailableAsync()) throw new Error('Compartir archivos no está disponible.');
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(contents);
  await Sharing.shareAsync(file.uri, { mimeType });
}
