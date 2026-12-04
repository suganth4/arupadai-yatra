import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { AppCard } from '../ui/AppCard';
import { AppIcon } from '../ui/AppIcon';
import { AppProgress } from '../ui/AppProgress';
import { AppText } from '../ui/AppText';

export function TempleProgress({
  completed,
  total = 6,
  onPress,
}: {
  completed: number;
  total?: number;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="active:opacity-80"
    >
      <AppCard variant="highlight">
        <View className="flex-row items-center gap-2">
          <View className="flex-1 gap-1">
            <AppText variant="caption" language="ta" color="primary">
              அறுபடை தரிசனம்
            </AppText>
            <AppText variant="subtitle" weight="semibold" color="primary">
              Temple journey
            </AppText>
          </View>
          <AppText weight="bold" color="primary">
            {completed} / {total}
          </AppText>
        </View>
        <AppProgress
          label="Temple darshan progress"
          value={completed}
          max={total}
        />
        <View className="flex-row items-center gap-1">
          <AppText variant="caption" color="primary">
            {completed} temples completed · View journey
          </AppText>
          <AppIcon icon={ChevronRight} size={15} />
        </View>
      </AppCard>
    </Pressable>
  );
}
