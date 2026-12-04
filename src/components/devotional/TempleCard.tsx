import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import type { VisitStatus } from '@/features/trips/model';
import { AppBadge, type BadgeStatus } from '../ui/AppBadge';
import { AppIcon } from '../ui/AppIcon';
import { AppText } from '../ui/AppText';
import { TempleArtwork } from './TempleArtwork';

const treatments: Record<VisitStatus, BadgeStatus> = {
  Upcoming: 'upcoming',
  Arrived: 'ongoing',
  Completed: 'completed',
  Skipped: 'cancelled',
};

export function TempleStatus({ status }: { status?: VisitStatus }) {
  return (
    <AppBadge
      status={status ? treatments[status] : 'upcoming'}
      label={status ?? 'Yet to visit'}
    />
  );
}

export function TempleCard({
  name,
  tamilName,
  place,
  status,
  onPress,
}: {
  name: string;
  tamilName: string;
  place: string;
  status?: VisitStatus;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${place}, ${status ?? 'Yet to visit'}`}
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-card border border-border bg-surface p-3 active:opacity-80"
    >
      <View
        className={`h-[58px] w-[58px] items-center justify-center rounded-button ${status === 'Completed' ? 'bg-success/10' : 'bg-gold/20'}`}
      >
        <TempleArtwork />
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <AppText language="ta" weight="bold" color="primary">
          {tamilName}
        </AppText>
        <AppText variant="caption" color="secondary">
          {name} · {place}
        </AppText>
        <TempleStatus status={status} />
      </View>
      <AppIcon icon={ChevronRight} size={18} tone="muted" />
    </Pressable>
  );
}
