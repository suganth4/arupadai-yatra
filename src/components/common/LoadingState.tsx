import { ActivityIndicator, View } from 'react-native';
import { AppText } from '../ui/AppText';
export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return <View accessibilityRole="progressbar" accessibilityLabel={message} accessibilityState={{ busy: true }} className="min-h-feedback items-center justify-center gap-3 p-4"><ActivityIndicator size="large" className="text-primary"/><AppText color="secondary" align="center">{message}</AppText></View>;
}
