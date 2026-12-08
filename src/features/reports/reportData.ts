import { settlementProgress, summarize } from '@/features/trips/ledger';
import { type Yatra } from '@/features/trips/model';
import { dateRange, money } from '@/lib/format';
import palette from '@/theme/palette.json';

export function reportData(yatra: Yatra, includeSettlement = false) {
  const totals = summarize(yatra);
  const categories = new Map<string, number>();
  for (const expense of yatra.expenses) {
    categories.set(
      expense.category,
      (categories.get(expense.category) ?? 0) + expense.amount,
    );
  }
  const breakdown =
    yatra.remote?.categoryTotals ??
    Array.from(categories, ([category, amount]) => ({ category, amount }));
  const lines = [
    [
      'Devotees',
      String(yatra.remote?.summary.devotees ?? yatra.members.length),
    ],
    ['Expected collection', money(totals.expected)],
    ['Actual collection', money(totals.collected)],
    ['Pending collection', money(totals.pending)],
    ['Total expenses', money(totals.expenses)],
    ['Available group funds', money(totals.balance)],
    ['Temple visits completed', `${totals.visited} / 6`],
  ];
  const tracking: string[][] = [];
  if (includeSettlement && yatra.settlement) {
    const names = new Map(yatra.members.map(({ id, name }) => [id, name]));
    for (const row of settlementProgress(yatra, totals).rows) {
      if (!row.balance) continue;
      const direction = row.balance > 0 ? 'Refund' : 'Due';
      tracking.push([
        `${names.get(row.memberId) ?? 'Devotee'} · ${direction}`,
        `${money(row.completed)} / ${money(Math.abs(row.balance))}`,
      ]);
    }
  }
  return {
    totals,
    breakdown,
    lines,
    tracking,
    dates: dateRange(yatra.trip.start, yatra.trip.end),
  };
}

function escapeHtml(value: string) {
  const characters: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => characters[character]);
}

export function reportHtml(yatra: Yatra, includeSettlement = false) {
  const { breakdown, dates, lines, tracking } = reportData(
    yatra,
    includeSettlement,
  );
  const renderRows = (rows: string[][]) =>
    rows
      .map(
        ([label, value]) =>
          `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`,
      )
      .join('');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <title>${escapeHtml(yatra.trip.name)} — Financial report</title>
    <style>
      body { max-width: 680px; margin: 32px auto; padding: 0 24px; color: ${palette.foreground}; font: 15px system-ui, sans-serif; }
      h1, h2 { color: ${palette.primary}; } h1 { margin-bottom: 4px; } h2 { margin-top: 28px; }
      p { margin: 6px 0; } table { width: 100%; border-collapse: collapse; }
      tr { break-inside: avoid; } th, td { padding: 9px; border-bottom: 1px solid ${palette.border}; }
      th { text-align: left; font-weight: 500; } td { text-align: right; }
    </style></head><body>
    <p lang="ta">அறுபடை யாத்திரை</p><h1>${escapeHtml(yatra.trip.name)}</h1>
    <p>${escapeHtml(dates)}</p><h2>Financial summary</h2><table>${renderRows(lines)}</table>
    <h2>Expense breakdown</h2>
    ${breakdown.length ? `<table>${renderRows(breakdown.map(({ category, amount }) => [category, money(amount)]))}</table>` : '<p>No expenses recorded.</p>'}
    ${tracking.length ? `<h2>Settlement tracking</h2><table>${renderRows(tracking)}</table>` : ''}
    </body></html>`;
}
