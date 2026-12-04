import { router } from 'expo-router';
import { Fragment, useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import { InfoBanner } from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { ValueHero } from '@/components/common/ValueHero';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { settle, summarize } from '@/features/trips/ledger';
import { money } from '@/lib/format';
import { updateTrip, useYatra } from '@/store/yatra';

export default function SettlementScreen() {
  const { yatra, kind, member, admin, canEdit } = useYatra();
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useSubmit();
  const totals = summarize(yatra);
  const count = yatra.members.length;
  const rows = settle(yatra, totals).filter(
    (item) => admin || item.id === member?.id,
  );

  function lockTrip() {
    void run(
      () =>
        updateTrip(kind, (trip) => ({
          ...trip,
          trip: { ...trip.trip, closed: true },
        })),
      () => setConfirm(false),
    );
  }

  return (
    <AppScreen title="Final settlement" backTo="/more">
      <ValueHero
        label="Equal expense share per devotee"
        value={count ? money(Math.round(totals.expenses / count)) : '—'}
        caption={`${count} devotees · ${money(totals.expenses)} total expense`}
      />
      <InfoBanner>
        Each balance is contributions plus expenses paid personally, minus the
        devotee’s share. Settle refunds and amounts due with your group.
      </InfoBanner>
      {yatra.trip.closed ? (
        <InfoBanner>This yatra is completed and locked.</InfoBanner>
      ) : null}
      {rows.length ? (
        <AppCard spacing="rows">
          {rows.map(({ id, name, paid, credit, share, balance }, index) => (
            <Fragment key={id}>
              {index > 0 ? <RowDivider /> : null}
              <DataRow
                initials={name.slice(0, 1)}
                title={name}
                subtitle={`Share ${money(share)} · Paid ${money(paid)}${credit ? ` · Personal credit ${money(credit)}` : ''}`}
                detail={
                  <>
                    <AppText weight="semibold" align="right">
                      {money(Math.abs(balance))}
                    </AppText>
                    <AppBadge
                      status={
                        balance < 0
                          ? 'partial'
                          : balance === 0
                            ? 'neutral'
                            : 'paid'
                      }
                      label={
                        balance < 0
                          ? 'Due'
                          : balance === 0
                            ? 'Settled'
                            : 'Refund / credit'
                      }
                    />
                  </>
                }
              />
            </Fragment>
          ))}
        </AppCard>
      ) : (
        <EmptyState
          title={admin ? 'No devotees to settle' : 'Member record unavailable'}
          description={
            admin
              ? 'Add your devotees to calculate each person’s share.'
              : undefined
          }
        />
      )}
      <AppButton
        title="View trip report"
        variant="secondary"
        onPress={() => router.push('/report')}
      />
      {canEdit ? (
        <AppButton
          title="Lock completed trip"
          variant="outline"
          onPress={() => setConfirm(true)}
        />
      ) : null}
      <ConfirmDialog
        visible={confirm}
        title="Lock this yatra?"
        message={
          error ||
          'The trip and ledger will become read-only. Confirm with your group that all expenses and payments are recorded.'
        }
        confirmLabel="Lock yatra"
        loading={busy}
        destructive
        onConfirm={lockTrip}
        onCancel={() => setConfirm(false)}
      />
    </AppScreen>
  );
}
