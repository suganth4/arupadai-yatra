import { View } from 'react-native';

export function AppProgress({
  value,
  max,
  label,
  light = false,
}: {
  value: number;
  max: number;
  label: string;
  light?: boolean;
}) {
  const percent =
    max > 0 && Number.isFinite(value / max)
      ? Math.round(Math.min(1, Math.max(0, value / max)) * 100)
      : 0;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      className={`h-2 overflow-hidden rounded-full ${light ? 'bg-surface/20' : 'bg-primary/10'}`}
    >
      <View
        className={`h-full rounded-full ${light ? 'bg-gold-light' : 'bg-success'}`}
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
