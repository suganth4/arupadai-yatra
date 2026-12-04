import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AppText } from '../ui/AppText';

export function ValueHero({
  label,
  value,
  caption,
  children,
  language = 'en',
}: {
  label: string;
  value: string;
  caption?: string;
  children?: ReactNode;
  language?: 'en' | 'ta';
}) {
  return (
    <View className="relative gap-2 overflow-hidden rounded-card bg-primary p-5">
      <View
        pointerEvents="none"
        className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-gold-light/10"
      />
      <View
        pointerEvents="none"
        className="absolute -right-11 -top-[76px] h-56 w-56 rounded-full border border-gold-light/15"
      />
      <View
        pointerEvents="none"
        className="absolute -right-6 -top-14 h-48 w-48 rounded-full border border-gold-light/25"
      />
      <AppText variant="small" color="white" language={language}>
        {label}
      </AppText>
      <AppText variant="amount" color="white">
        {value}
      </AppText>
      {children}
      {caption ? (
        <AppText variant="caption" color="white">
          {caption}
        </AppText>
      ) : null}
    </View>
  );
}

export function HeroBreakdown({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <View className="mt-2 flex-row flex-wrap gap-3 border-t border-surface/20 pt-3">
      {items.map(({ label, value }) => (
        <View key={label} className="min-w-[105px] flex-1 gap-1">
          <AppText variant="caption" color="white">
            {label}
          </AppText>
          <AppText variant="subtitle" color="white" weight="bold">
            {value}
          </AppText>
        </View>
      ))}
    </View>
  );
}
