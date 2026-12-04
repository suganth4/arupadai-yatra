import { View } from 'react-native';
import { AppText } from './AppText';
export type BadgeStatus = 'paid' | 'partial' | 'pending' | 'completed' | 'upcoming' | 'ongoing' | 'cancelled' | 'neutral';
const badges = {
  paid: { label: 'Paid', bg: 'bg-success/10', color: 'primary' },
  partial: { label: 'Partial', bg: 'bg-warning/10', color: 'warning' },
  pending: { label: 'Pending', bg: 'bg-danger/10', color: 'danger' },
  completed: { label: 'Completed', bg: 'bg-success/10', color: 'primary' },
  upcoming: { label: 'Upcoming', bg: 'bg-primary/10', color: 'primary' },
  ongoing: { label: 'Ongoing', bg: 'bg-gold/20', color: 'warning' },
  cancelled: { label: 'Cancelled', bg: 'bg-danger/10', color: 'danger' },
  neutral: { label: 'Unknown', bg: 'bg-muted/10', color: 'secondary' },
} as const;
export function AppBadge({ status, label, language = 'en' }: { status: BadgeStatus; label?: string; language?: 'en' | 'ta' }) {
  const badge = badges[status];
  return <View className={`self-start rounded-md px-2 py-1 ${badge.bg}`}><AppText variant="caption" weight="semibold" color={badge.color} language={language}>{label ?? badge.label}</AppText></View>;
}
