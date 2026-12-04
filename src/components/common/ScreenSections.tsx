import type { ReactNode } from 'react';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { AppCard } from '../ui/AppCard';
import { AppIcon } from '../ui/AppIcon';
import { AppText } from '../ui/AppText';

export function SectionHeading({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View className="min-h-8 flex-row items-center justify-between gap-3">
      <AppText
        accessibilityRole="header"
        variant="subtitle"
        weight="semibold"
        className="flex-1"
      >
        {title}
      </AppText>
      {action && onPress ? (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          className="min-h-control flex-row items-center gap-1 active:opacity-60"
        >
          <AppText variant="small" color="primary" weight="semibold">
            {action}
          </AppText>
          <AppIcon icon={ChevronRight} size={15} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function Columns({ children }: { children: ReactNode }) {
  return <View className="flex-row flex-wrap gap-3">{children}</View>;
}

export function StatTile({
  label,
  value,
  warning,
  icon,
}: {
  label: string;
  value: string;
  warning?: boolean;
  icon?: LucideIcon;
}) {
  return (
    <AppCard className="min-w-[130px] flex-1 gap-1">
      <View className="flex-row items-center gap-1.5">
        {icon ? <AppIcon icon={icon} size={16} tone="muted" /> : null}
        <AppText variant="caption" color="secondary" className="flex-1">
          {label}
        </AppText>
      </View>
      <AppText
        variant="title"
        weight="bold"
        color={warning ? 'warning' : 'primary'}
      >
        {value}
      </AppText>
    </AppCard>
  );
}

export function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <View className="rounded-button bg-gold/20 p-3">
      <AppText variant="small">{children}</AppText>
    </View>
  );
}

export function InlineError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <View className="rounded-button border border-danger/30 bg-danger/10 p-3">
      <AppText
        variant="small"
        color="danger"
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        {message}
      </AppText>
    </View>
  );
}
