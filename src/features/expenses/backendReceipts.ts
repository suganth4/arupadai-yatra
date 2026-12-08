import type { ImagePickerAsset } from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { api, apiMessage, write } from '@/lib/api/client';
import type { Receipt } from '@/lib/api/types';

function pathFor(tripId: string, expenseId: string) {
  return `/trips/${tripId}/expenses/${expenseId}/receipts`;
}

export function useBackendReceipt(
  tripId: string,
  expenseId?: string,
  version?: number,
) {
  const [attempt, setAttempt] = useState(0);
  const key = expenseId
    ? `${tripId}/${expenseId}/${version}/${attempt}`
    : undefined;
  const [state, setState] = useState<{
    key: string;
    receipt?: Receipt;
    error?: string;
  }>();
  useEffect(() => {
    if (!expenseId || !key) return;
    let cancelled = false;
    void api<Receipt[]>(pathFor(tripId, expenseId)).then(
      ([receipt]) => {
        if (!cancelled) setState({ key, receipt });
      },
      (error: unknown) => {
        if (!cancelled) setState({ key, error: apiMessage(error) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [tripId, expenseId, key]);
  return {
    receipt: key === state?.key ? state?.receipt : undefined,
    error: key === state?.key ? state?.error : undefined,
    loading: Boolean(key && key !== state?.key),
    retry: () => setAttempt((count) => count + 1),
  };
}

export function validateAttachment(asset: ImagePickerAsset) {
  if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024)
    return 'Choose a receipt photo under 5 MiB.';
  if (asset.mimeType && !['image/jpeg', 'image/png'].includes(asset.mimeType))
    return 'Choose a JPEG or PNG receipt photo.';
  if (Platform.OS === 'web' && !asset.file)
    return 'Choose the receipt photo again.';
  return null;
}

export function uploadAttachment(
  tripId: string,
  expenseId: string,
  asset: ImagePickerAsset,
) {
  const body = new FormData();
  if (asset.file && Platform.OS === 'web') {
    body.append('file', asset.file);
  } else {
    // React Native FormData accepts a local URI with its multipart metadata.
    body.append('file', {
      uri: asset.uri,
      name: asset.fileName ?? 'receipt',
      type: asset.mimeType ?? 'application/octet-stream',
    } as unknown as Blob);
  }
  return write(
    pathFor(tripId, expenseId),
    'POST',
    body,
    asset.assetId ?? asset.uri,
  );
}

export function removeAttachment(
  tripId: string,
  expenseId: string,
  receiptId: string,
) {
  return write(`${pathFor(tripId, expenseId)}/${receiptId}/remove`, 'POST', {
    reason: 'Removed by organizer',
  });
}

export function getReceiptDownload(
  tripId: string,
  expenseId: string,
  receiptId: string,
) {
  return api<{ url: string }>(
    `${pathFor(tripId, expenseId)}/${receiptId}/download`,
  );
}
