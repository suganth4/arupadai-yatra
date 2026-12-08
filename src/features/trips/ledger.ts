import type { Expense, Yatra } from './model';

export function summarize(yatra: Yatra) {
  const paid = new Map<string, number>();
  const credits = new Map<string, number>();
  let collected = 0;
  let expenses = 0;
  let cashExpenses = 0;
  let expected = 0;
  let pending = 0;

  for (const payment of yatra.payments) {
    collected += payment.amount;
    paid.set(
      payment.memberId,
      (paid.get(payment.memberId) ?? 0) + payment.amount,
    );
  }
  for (const expense of yatra.expenses) {
    expenses += expense.amount;
    if (expense.payerId === null) cashExpenses += expense.amount;
    else
      credits.set(
        expense.payerId,
        (credits.get(expense.payerId) ?? 0) + expense.amount,
      );
  }
  for (const member of yatra.members) {
    expected += member.due;
    pending += Math.max(0, member.due - (paid.get(member.id) ?? 0));
  }

  return {
    paid,
    credits,
    collected,
    expenses,
    expected,
    pending,
    balance: collected - cashExpenses + settlementCashDelta(yatra),
    visited: Object.values(yatra.visits).filter(
      (visit) => visit?.status === 'Completed',
    ).length,
    ...yatra.remote?.summary,
  };
}

export function contributionStatus(due: number, paid: number) {
  if (paid >= due) return 'paid';
  return paid > 0 ? 'partial' : 'pending';
}

export function settle(yatra: Yatra, totals = summarize(yatra)) {
  if (yatra.settlement) return yatra.settlement.rows;
  if (yatra.remote) return yatra.remote.preview?.rows ?? [];
  if (!yatra.members.length) return [];

  const weights = yatra.members.map((member) =>
    member.type === 'CHILD' ? 1 : 2,
  );
  const totalWeight = BigInt(
    weights.reduce((total, weight) => total + weight, 0),
  );
  const rows = yatra.members.map((member, index) => {
    const weight = weights[index];
    const numerator = BigInt(totals.expenses) * BigInt(weight);
    return {
      memberId: member.id,
      weight,
      share: Number(numerator / totalWeight),
      remainder: Number(numerator % totalWeight),
      paid: totals.paid.get(member.id) ?? 0,
      credit: totals.credits.get(member.id) ?? 0,
    };
  });
  const remaining =
    totals.expenses - rows.reduce((sum, row) => sum + row.share, 0);
  const ranked = [...rows].sort(
    (a, b) => b.remainder - a.remainder || a.memberId.localeCompare(b.memberId),
  );
  for (const row of ranked.slice(0, remaining)) row.share += 1;
  return rows.map(({ remainder: _remainder, ...row }) => ({
    ...row,
    balance: row.paid + row.credit - row.share,
  }));
}

function settlementCashDelta(yatra: Yatra) {
  return (yatra.settlement?.payments ?? []).reduce((cash, payment) => {
    if (payment.voided) return cash;
    return (
      cash + (payment.direction === 'due' ? payment.amount : -payment.amount)
    );
  }, 0);
}

export function settlementProgress(yatra: Yatra, totals = summarize(yatra)) {
  const paid = new Map<string, number>();
  for (const payment of yatra.settlement?.payments ?? []) {
    if (payment.voided) continue;
    paid.set(
      payment.memberId,
      (paid.get(payment.memberId) ?? 0) + payment.amount,
    );
  }
  const rows = settle(yatra, totals).map((row) => {
    const completed = paid.get(row.memberId) ?? 0;
    return { ...row, completed, pending: Math.abs(row.balance) - completed };
  });
  let refundsPending = 0;
  let refundsReturned = 0;
  let duesPending = 0;
  for (const row of rows) {
    if (row.balance > 0) {
      refundsPending += row.pending;
      refundsReturned += row.completed;
    } else {
      duesPending += row.pending;
    }
  }
  return {
    rows,
    refundsPending,
    refundsReturned,
    duesPending,
    ...yatra.remote?.settlementTotals,
  };
}

export function newestExpenses(expenses: Expense[]) {
  return expenses
    .slice()
    .reverse()
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}
