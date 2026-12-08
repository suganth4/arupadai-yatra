import { randomUUID } from 'expo-crypto';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';
import type { Receipt } from '@/features/trips/model';

const web = Platform.OS === 'web';

export async function chooseReceipt(remote = false) {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    base64: web && !remote,
  });
  return result.canceled ? null : result.assets[0];
}

export async function saveReceipt(
  asset: ImagePicker.ImagePickerAsset,
): Promise<Receipt> {
  const name = asset.fileName || 'Receipt photo';
  if (web) {
    if (!asset.base64 || asset.base64.length > 1_000_000) {
      throw new Error('Choose a receipt photo under 750 KB on the web.');
    }
    return {
      name,
      uri: `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`,
    };
  }

  const extension = /\.([a-z0-9]{2,5})(?:\?|$)/i.exec(asset.uri)?.[1] ?? 'jpg';
  const key = `receipt-${randomUUID()}.${extension}`;
  await new File(asset.uri).copy(new File(Paths.document, key));
  return { name, uri: key };
}

export function receiptUri(receipt: Receipt) {
  return web ? receipt.uri : new File(Paths.document, receipt.uri).uri;
}

export async function removeReceipt(receipt?: Receipt) {
  if (web || !receipt) return;
  try {
    const file = new File(Paths.document, receipt.uri);
    if (file.exists) await file.delete();
  } catch {
    // The ledger has already removed the receipt reference.
  }
}
