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
    balance: collected - cashExpenses,
    visited: Object.values(yatra.visits).filter(
      (visit) => visit?.status === 'Completed',
    ).length,
  };
}

export function contributionStatus(due: number, paid: number) {
  if (paid >= due) return 'paid';
  return paid > 0 ? 'partial' : 'pending';
}

export function settle(yatra: Yatra, totals = summarize(yatra)) {
  const count = yatra.members.length;
  const base = count ? Math.floor(totals.expenses / count) : 0;
  const remainder = count ? totals.expenses % count : 0;

  // Assign leftover paise in member order so allocations sum to the exact expense total.
  return yatra.members.map((member, index) => {
    const share = base + Number(index < remainder);
    const paid = totals.paid.get(member.id) ?? 0;
    const credit = totals.credits.get(member.id) ?? 0;
    return { ...member, paid, credit, share, balance: paid + credit - share };
  });
}

export function newestExpenses(expenses: Expense[]) {
  return expenses
    .slice()
    .reverse()
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
}
