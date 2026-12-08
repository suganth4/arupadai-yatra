import { settle, settlementProgress, summarize } from './ledger';
import type { SettlementPayment, Yatra } from './model';

export function finalizeSettlement(yatra: Yatra): Yatra | string {
  const totals = summarize(yatra);
  if (!yatra.members.length) return 'Add devotees before finalizing.';
  if (totals.balance < 0)
    return 'Restore the group cash balance before finalizing.';
  return {
    ...yatra,
    settlement: { rows: settle(yatra, totals), payments: [] },
  };
}

export function recordSettlementPayment(
  yatra: Yatra,
  payment: Omit<SettlementPayment, 'direction' | 'voided'>,
): Yatra | string {
  const { settlement } = yatra;
  if (!settlement) return 'Finalize the settlement first.';
  const totals = summarize(yatra);
  const row = settlementProgress(yatra, totals).rows.find(
    (item) => item.memberId === payment.memberId,
  );
  const member = yatra.members.find((item) => item.id === payment.memberId);
  if (!row || !member) return 'This devotee is no longer in the settlement.';
  if (
    !Number.isSafeInteger(payment.amount) ||
    payment.amount <= 0 ||
    payment.amount > row.pending
  )
    return 'Enter an amount within the pending balance.';
  if (
    payment.counterpartyId !== member.id &&
    payment.counterpartyId !== member.guardianId
  )
    return 'Select the devotee or their linked guardian.';
  const direction = row.balance > 0 ? 'refund' : 'due';
  if (direction === 'refund' && payment.amount > totals.balance)
    return 'Insufficient group cash. Record outstanding dues before paying this refund.';
  return {
    ...yatra,
    settlement: {
      ...settlement,
      payments: [...settlement.payments, { ...payment, direction }],
    },
  };
}

export function voidSettlementPayment(
  yatra: Yatra,
  paymentId: string,
): Yatra | string {
  const { settlement } = yatra;
  if (!settlement) return 'Finalize the settlement first.';
  const payment = settlement.payments.find(
    (item) => item.id === paymentId && !item.voided,
  );
  if (!payment) return 'This payment has already been voided.';
  if (payment.direction === 'due' && summarize(yatra).balance < payment.amount)
    return 'Voiding this payment would make group cash negative.';
  return {
    ...yatra,
    settlement: {
      ...settlement,
      payments: settlement.payments.map((item) =>
        item.id === paymentId ? { ...item, voided: true } : item,
      ),
    },
  };
}

export function closeSettledTrip(yatra: Yatra): Yatra | string {
  const totals = summarize(yatra);
  if (
    !yatra.settlement ||
    totals.balance !== 0 ||
    settlementProgress(yatra, totals).rows.some((row) => row.pending !== 0)
  )
    return 'Complete all refunds and dues and clear the group cash balance first.';
  return { ...yatra, trip: { ...yatra.trip, closed: true } };
}
