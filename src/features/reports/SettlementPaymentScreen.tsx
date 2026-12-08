import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { EmptyState } from '@/components/common/EmptyState';
import { AmountField, TripForm, useSubmit } from '@/components/common/TripForm';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppText } from '@/components/ui/AppText';
import { settlementProgress } from '@/features/trips/ledger';
import {
  paymentModes,
  type Member,
  type PaymentMode,
} from '@/features/trips/model';
import { recordSettlementPayment } from '@/features/trips/settlement';
import { dateValue, money, parseAmount, selectOptions } from '@/lib/format';
import {
  mutateBackendTrip,
  remoteTrip,
  updateFinalizedTrip,
  useYatra,
} from '@/store/yatra';
import { recordMovement } from '@/lib/api/trips';

export default function SettlementPaymentScreen() {
  const { yatra, tripId, canSettle } = useYatra();
  const { member } = useLocalSearchParams<{ member?: string }>();
  const devotee = yatra.members.find((item) => item.id === member);
  const row = settlementProgress(yatra).rows.find(
    (item) => item.memberId === member,
  );
  if (!canSettle || !yatra.settlement || !devotee || !row || row.pending <= 0) {
    return (
      <AppScreen title="Settlement payment" backTo="/settlement">
        <EmptyState
          title="No payment to record"
          description="Only the organizer can record payments against a finalized balance."
        />
      </AppScreen>
    );
  }

  return (
    <PaymentForm
      key={`${tripId}:${devotee.id}`}
      devotee={devotee}
      pending={row.pending}
      refund={row.balance > 0}
      guardian={yatra.members.find((item) => item.id === devotee.guardianId)}
      tripId={tripId}
    />
  );
}

function PaymentForm({
  devotee,
  guardian,
  tripId,
  pending,
  refund,
}: {
  devotee: Member;
  guardian: Member | undefined;
  tripId: string;
  pending: number;
  refund: boolean;
}) {
  const [amount, setAmount] = useState(String(pending / 100));
  const [counterpartyId, setCounterparty] = useState(
    guardian?.id ?? devotee.id,
  );
  const [date, setDate] = useState(() => new Date());
  const [mode, setMode] = useState<PaymentMode>('Cash');
  const [reference, setReference] = useState('');
  const { busy, error, run } = useSubmit();

  async function save() {
    const paise = parseAmount(amount);
    if (paise === null)
      return 'Enter a payment greater than zero, using up to two decimal places.';
    const payment = {
      id: randomUUID(),
      memberId: devotee.id,
      counterpartyId,
      amount: paise,
      mode,
      date: dateValue(date),
      reference: reference.trim(),
    };
    const active = remoteTrip(tripId);
    if (active) {
      const settlementId = active.settlementIds[devotee.id];
      if (!settlementId) return 'This devotee is no longer in the settlement.';
      return mutateBackendTrip(tripId, () =>
        recordMovement(tripId, settlementId, {
          ...payment,
          direction: refund ? 'refund' : 'due',
        }),
      );
    }
    return updateFinalizedTrip(tripId, (trip) =>
      recordSettlementPayment(trip, payment),
    );
  }

  return (
    <AppScreen
      title={refund ? 'Record actual refund' : 'Record actual due received'}
      backTo="/settlement"
    >
      <TripForm
        label="Confirm payment"
        busy={busy}
        error={error}
        onPress={() => run(save, () => router.dismissTo('/settlement'))}
      >
        <AppText color="secondary">
          {devotee.name} · Pending {money(pending)}
        </AppText>
        <AmountField value={amount} onChangeText={setAmount} featured />
        <AppSelect
          label={refund ? 'Received by' : 'Paid by'}
          value={counterpartyId}
          onChange={setCounterparty}
          options={[
            ...(guardian
              ? [{ value: guardian.id, label: `Guardian · ${guardian.name}` }]
              : []),
            {
              value: devotee.id,
              label: guardian ? `${devotee.name} (direct)` : devotee.name,
            },
          ]}
        />
        <AppDatePicker label="Date" value={date} onChange={setDate} />
        <AppSelect
          label="Payment mode"
          value={mode}
          options={selectOptions(paymentModes)}
          onChange={setMode}
        />
        <AppInput
          label="Reference (optional)"
          value={reference}
          onChangeText={setReference}
          maxLength={120}
        />
      </TripForm>
    </AppScreen>
  );
}
