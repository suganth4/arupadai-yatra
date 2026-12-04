import type { ReactNode } from 'react';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { AppIcon } from '../ui/AppIcon';
import { AppText } from '../ui/AppText';

export function DataRow({
  icon,
  initials,
  title,
  subtitle,
  detail,
  onPress,
}: {
  icon?: LucideIcon;
  initials?: string;
  title: string;
  subtitle?: string;
  detail?: ReactNode;
  onPress?: () => void;
}) {
  const content = (
    <>
      {icon || initials ? (
        <View
          aria-hidden
          className="h-10 w-10 items-center justify-center rounded-button bg-primary/10"
        >
          {icon ? (
            <AppIcon icon={icon} size={20} />
          ) : (
            <AppText color="primary" weight="bold">
              {initials}
            </AppText>
          )}
        </View>
      ) : null}
      <View className="min-w-0 flex-1 gap-0.5">
        <AppText weight="semibold">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="secondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {detail ? (
        <View className="max-w-[46%] items-end gap-1">{detail}</View>
      ) : null}
      {onPress ? <AppIcon icon={ChevronRight} size={16} tone="muted" /> : null}
    </>
  );
  const row = 'min-h-control flex-row items-center gap-2.5 py-2';

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      className={`${row} active:opacity-70`}
      onPress={onPress}
    >
      {content}
    </Pressable>
  ) : (
    <View className={row}>{content}</View>
  );
}

export function RowDivider() {
  return <View className="border-t border-border" />;
}
