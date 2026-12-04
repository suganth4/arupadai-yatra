import { printAsync } from 'expo-print';
import { Share } from 'react-native';

export async function printReport(html: string) {
  await printAsync({ html });
}

export async function shareSummary(title: string, message: string) {
  const result = await Share.share({ title, message });
  return result.action === Share.sharedAction ? 'Summary shared' : null;
}
