import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Columns,
  InfoBanner,
  InlineError,
  StatTile,
} from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { ValueHero } from '@/components/common/ValueHero';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { settlementProgress, summarize } from '@/features/trips/ledger';
import { devoteeLabel, familyMembers } from '@/features/trips/model';
import {
  closeSettledTrip,
  finalizeSettlement,
  voidSettlementPayment,
} from '@/features/trips/settlement';
import { displayDate, money } from '@/lib/format';
import {
  mutateBackendTrip,
  remoteTrip,
  updateFinalizedTrip,
  updateTrip,
  useYatra,
} from '@/store/yatra';
import { write } from '@/lib/api/client';

type Confirmation =
  | { action: 'finalize'; revision?: string }
  | { action: 'close' }
  | { action: 'void'; id: string };

const confirmations = {
  finalize: {
    title: 'Finalize settlement?',
    message:
      'Finalize these shares and lock expenses, contributions, and the devotee list.',
    label: 'Finalize settlement',
  },
  close: {
    title: 'Close this yatra?',
    message:
      'Once all balances are cleared, close the yatra and lock the settlement records.',
    label: 'Close yatra',
  },
  void: {
    title: 'Void this payment record?',
    message:
      'This corrects the ledger. If money already moved, resolve the transfer with the devotee.',
    label: 'Void record',
  },
};

export default function SettlementScreen() {
  const { yatra, tripId, member, admin, canEdit, canSettle } = useYatra();
  const [confirm, setConfirm] = useState<Confirmation | null>(null);
  const { busy, error, run, clearError } = useSubmit();
  const totals = summarize(yatra);
  const { rows, refundsPending, refundsReturned, duesPending } =
    settlementProgress(yatra, totals);
  const household = new Set(
    familyMembers(yatra, member).map((item) => item.id),
  );
  const visible = rows.filter((row) => admin || household.has(row.memberId));
  const devotees = new Map(yatra.members.map((item) => [item.id, item]));
  const settlement = yatra.settlement;
  const dialog = confirm && confirmations[confirm.action];

  function openConfirmation(choice: Confirmation) {
    clearError();
    setConfirm(choice);
  }

  function confirmAction() {
    if (!confirm) return;
    const choice = confirm;
    const task = async () => {
      if (yatra.remote) {
        const path = `/trips/${tripId}`;
        if (choice.action === 'finalize') {
          const revision = choice.revision;
          if (!revision)
            return 'Add devotees and refresh the settlement first.';
          const failure = await mutateBackendTrip(tripId, () =>
            write(`${path}/settlement/finalize`, 'POST', {
              expectedFinanceRevision: revision,
            }),
          );
          const current = remoteTrip(tripId);
          if (
            failure &&
            current &&
            current.yatra.remote?.preview?.revision !== revision
          )
            setConfirm(null);
          return failure;
        }
        if (choice.action === 'close')
          return mutateBackendTrip(tripId, () =>
            write(`${path}/close`, 'POST'),
          );
        return mutateBackendTrip(tripId, () =>
          write(`${path}/settlement-transactions/${choice.id}/void`, 'POST', {
            reason: 'Voided by organizer',
          }),
        );
      }
      if (confirm.action === 'finalize')
        return updateTrip(tripId, finalizeSettlement);
      if (confirm.action === 'close')
        return updateFinalizedTrip(tripId, closeSettledTrip);
      return updateFinalizedTrip(tripId, (trip) =>
        voidSettlementPayment(trip, confirm.id),
      );
    };
    void run(task, () => setConfirm(null));
  }

  return (
    <AppScreen title="Final settlement" backTo="/more">
      <ValueHero
        label="Weighted expense settlement"
        value={money(totals.expenses)}
        caption={`${yatra.remote?.summary.devotees ?? rows.length} devotees · adult 2 units / child 1 unit`}
      />
      <InfoBanner>
        {yatra.trip.closed
          ? settlement
            ? 'Trip closed · all balances cleared.'
            : 'This yatra is completed and locked.'
          : settlement
            ? admin
              ? 'Settlement finalized. Expenses and contributions are locked. Record actual refunds and dues below.'
              : 'Settlement finalized. Your organizer records refunds and dues below.'
            : yatra.remote && !admin
              ? 'Your balances will appear after the organizer finalizes settlement.'
              : 'Preview only. Adult share is twice child share. Finalize before recording refunds or dues.'}
      </InfoBanner>
      {admin ? (
        <>
          <Columns>
            <StatTile label="Refunds pending" value={money(refundsPending)} />
            <StatTile label="Refunds returned" value={money(refundsReturned)} />
          </Columns>
          <Columns>
            <StatTile
              label="Dues pending"
              value={money(duesPending)}
              warning={duesPending > 0}
            />
            <StatTile
              label="Cash remaining"
              value={money(totals.balance)}
              warning={totals.balance < 0}
            />
          </Columns>
        </>
      ) : null}
      {visible.length ? (
        <AppCard spacing="rows">
          {visible.map((row, index) => {
            const devotee = devotees.get(row.memberId);
            if (!devotee) return null;
            const refund = row.balance > 0;
            const label =
              row.balance === 0
                ? 'No balance'
                : row.pending === 0
                  ? refund
                    ? 'Returned'
                    : 'Received'
                  : row.completed
                    ? 'Partial'
                    : refund
                      ? 'Not returned'
                      : 'Due';
            const payments =
              settlement?.payments.filter(
                (payment) =>
                  payment.memberId === row.memberId && !payment.voided,
              ) ?? [];
            return (
              <View key={row.memberId}>
                {index > 0 ? <RowDivider /> : null}
                <View className="gap-2 py-3">
                  <View className="flex-row items-start justify-between gap-3">
                    <AppText weight="semibold" className="flex-1">
                      {devotee.name} ·{' '}
                      {devotee.type === 'CHILD' ? 'Child' : 'Adult'}
                    </AppText>
                    <AppBadge
                      status={row.pending ? 'partial' : 'paid'}
                      label={label}
                    />
                  </View>
                  <AppText variant="caption" color="secondary">
                    {devoteeLabel(devotee, yatra.members)} · Paid{' '}
                    {money(row.paid)} · Share {money(row.share)}
                    {row.credit
                      ? ` · Personal credit ${money(row.credit)}`
                      : ''}
                  </AppText>
                  <View className="flex-row flex-wrap items-center justify-between gap-2">
                    <AppText weight="semibold">
                      {row.balance < 0 ? 'Due' : 'Refund'}{' '}
                      {money(Math.abs(row.balance))}
                    </AppText>
                    <AppText variant="caption" color="secondary">
                      Pending {money(row.pending)}
                    </AppText>
                  </View>
                  {canSettle && settlement && row.pending > 0 ? (
                    <AppButton
                      title={refund ? 'Record refund' : 'Record due received'}
                      variant="outline"
                      size="sm"
                      onPress={() =>
                        router.push({
                          pathname: '/record-settlement',
                          params: { member: devotee.id },
                        })
                      }
                    />
                  ) : null}
                  {payments.map((payment) => (
                    <View key={payment.id} className="gap-1">
                      <AppText variant="caption" color="secondary">
                        {money(payment.amount)} · {payment.mode} ·{' '}
                        {displayDate(payment.date)}
                        {' · '}
                        {devotees.get(payment.counterpartyId)?.name ??
                          'Devotee'}
                        {payment.reference ? ` · ${payment.reference}` : ''}
                      </AppText>
                      {canSettle ? (
                        <AppButton
                          title="Void incorrect record"
                          variant="ghost"
                          size="sm"
                          className="self-start"
                          onPress={() =>
                            openConfirmation({ action: 'void', id: payment.id })
                          }
                        />
                      ) : null}
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </AppCard>
      ) : (
        <EmptyState
          title={admin ? 'No devotees to settle' : 'Member record unavailable'}
          description={
            admin ? 'Add devotees to calculate their shares.' : undefined
          }
        />
      )}
      {canEdit && rows.length ? (
        <AppButton
          title="Finalize settlement"
          onPress={() =>
            openConfirmation({
              action: 'finalize',
              revision: yatra.remote?.preview?.revision,
            })
          }
        />
      ) : null}
      {canSettle && settlement ? (
        <AppButton
          title="Close trip after settlement"
          onPress={() => openConfirmation({ action: 'close' })}
        />
      ) : null}
      <AppButton
        title="View trip report"
        variant="secondary"
        onPress={() => router.push('/report')}
      />
      <InlineError message={dialog ? null : error} />
      {dialog ? (
        <ConfirmDialog
          visible
          title={dialog.title}
          message={error || dialog.message}
          confirmLabel={dialog.label}
          loading={busy}
          destructive={confirm.action === 'void'}
          onConfirm={confirmAction}
          onCancel={() => setConfirm(null)}
        />
      ) : null}
    </AppScreen>
  );
}
