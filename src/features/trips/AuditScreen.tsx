import { Fragment, useEffect, useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { AppCard } from '@/components/ui/AppCard';
import { allPages, apiMessage } from '@/lib/api/client';
import type { AuditEvent } from '@/lib/api/types';
import { dateValue, displayDate, displayTime, timeValue } from '@/lib/format';
import { useYatra } from '@/store/yatra';

const entities: Record<string, string> = {
  Trip: 'Yatra',
  TripMember: 'Devotee',
  TripJoinCode: 'Invitation',
  MemberLink: 'Private linking code',
  Collection: 'Contribution',
  Expense: 'Expense',
  ExpenseReceipt: 'Receipt',
  TempleVisit: 'Temple visit',
  JourneyStop: 'Journey stop',
  SettlementRun: 'Settlement',
  SettlementTransaction: 'Settlement payment',
};

export default function AuditScreen() {
  const { tripId, admin, remote } = useYatra();
  return (
    <AppScreen title="Trip activity" backTo="/more">
      {admin && remote ? (
        <AuditList key={tripId} tripId={tripId} />
      ) : (
        <EmptyState title="Organizer access required" />
      )}
    </AppScreen>
  );
}

function AuditList({ tripId }: { tripId: string }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<
    { attempt: number } & ({ rows: AuditEvent[] } | { error: string })
  >();

  useEffect(() => {
    let current = true;
    void allPages<AuditEvent>(`/trips/${tripId}/audit`).then(
      (rows) => {
        if (current)
          setResult({
            attempt,
            rows: rows.sort(
              (a, b) =>
                b.createdAt.localeCompare(a.createdAt) ||
                b.id.localeCompare(a.id),
            ),
          });
      },
      (error: unknown) => {
        if (current) setResult({ attempt, error: apiMessage(error) });
      },
    );
    return () => {
      current = false;
    };
  }, [tripId, attempt]);

  if (result?.attempt !== attempt)
    return <LoadingState message="Loading trip activity…" />;
  if ('error' in result)
    return (
      <ErrorState
        message={result.error}
        onRetry={() => setAttempt(attempt + 1)}
      />
    );
  if (!result.rows.length) return <EmptyState title="No activity recorded" />;

  return (
    <AppCard spacing="rows">
      {result.rows.map((event, index) => {
        const time = new Date(event.createdAt);
        const action = event.action.toLowerCase().replaceAll('_', ' ');
        return (
          <Fragment key={event.id}>
            {index ? <RowDivider /> : null}
            <DataRow
              title={`${entities[event.entityType] ?? event.entityType} · ${action}`}
              subtitle={`${displayDate(dateValue(time))} · ${displayTime(timeValue(time))}`}
            />
          </Fragment>
        );
      })}
    </AppCard>
  );
}
