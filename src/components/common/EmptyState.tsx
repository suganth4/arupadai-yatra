import { AppIcon } from '../ui/AppIcon';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Inbox } from 'lucide-react-native';
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
interface Props { title: string; description?: string; icon?: ReactNode; actionLabel?: string; onAction?: () => void; }
export function EmptyState({ title, description, icon, actionLabel, onAction }: Props) {
  return <View className="items-center gap-3 rounded-card border border-border bg-surface p-6"><View className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">{icon ?? <AppIcon icon={Inbox} size={28} tone="primary"/>}</View><AppText variant="title" align="center">{title}</AppText>{description ? <AppText color="secondary" align="center">{description}</AppText> : null}{actionLabel && onAction ? <AppButton title={actionLabel} onPress={onAction}/> : null}</View>;
}
