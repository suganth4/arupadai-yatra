import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { ChevronLeft, type LucideIcon } from 'lucide-react-native';
import { AppIcon } from '../ui/AppIcon';
import { AppText } from '../ui/AppText';

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  devotional?: boolean;
  language?: 'en' | 'ta';
  subtitleLanguage?: 'en' | 'ta';
}

export function HeaderAction({
  label,
  icon,
  onPress,
  children,
}: {
  label: string;
  icon?: LucideIcon;
  onPress: () => void;
  children?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-button bg-surface/10 active:opacity-70"
    >
      {icon ? <AppIcon icon={icon} tone="surface" size={23} /> : children}
    </Pressable>
  );
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  right,
  devotional = false,
  language = 'en',
  subtitleLanguage = language,
}: Props) {
  return (
    <View
      className={`flex-row items-center gap-3 px-4 pb-4 pt-3 ${devotional ? 'bg-primary' : 'border-b border-border bg-background'}`}
    >
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          className={`h-12 w-12 items-center justify-center rounded-button active:opacity-70 ${devotional ? 'bg-surface/10' : 'bg-primary/10'}`}
        >
          <AppIcon
            icon={ChevronLeft}
            tone={devotional ? 'surface' : 'primary'}
            size={24}
          />
        </Pressable>
      ) : null}
      <View className="min-w-0 flex-1 gap-1">
        {subtitle ? (
          <AppText
            variant="caption"
            color={devotional ? 'goldLight' : 'secondary'}
            language={subtitleLanguage}
          >
            {subtitle}
          </AppText>
        ) : null}
        <AppText
          accessibilityRole="header"
          variant="title"
          weight="bold"
          color={devotional ? 'white' : 'primary'}
          language={language}
        >
          {title}
        </AppText>
      </View>
      {right}
    </View>
  );
}
