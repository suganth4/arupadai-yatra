import type { ReactNode } from 'react';
import { LockKeyhole } from 'lucide-react-native';
import { useYatra } from '@/store/yatra';
import { AppIcon } from '../ui/AppIcon';
import { AppScreen } from './AppScreen';
import { EmptyState } from './EmptyState';

export function EditAccess({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const { canEdit, yatra } = useYatra();
  if (canEdit) return children;

  return (
    <AppScreen title={title}>
      <EmptyState
        title="This yatra is read-only"
        description={
          yatra.trip.closed
            ? 'The organizer has locked this yatra.'
            : yatra.settlement
              ? 'The ledger is locked for final settlement.'
              : 'Only the organizer can make changes.'
        }
        icon={<AppIcon icon={LockKeyhole} size={24} />}
      />
    </AppScreen>
  );
}
