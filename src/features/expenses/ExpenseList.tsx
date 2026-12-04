import { router } from 'expo-router';
import {
  Bus,
  CircleParking,
  Coffee,
  Fuel,
  HandHeart,
  HeartPulse,
  Hotel,
  ReceiptText,
  Ticket,
  Utensils,
  Wrench,
  type LucideIcon,
} from 'lucide-react-native';
import { Fragment } from 'react';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { displayDate, money } from '@/lib/format';
import type { Expense, ExpenseCategory } from '@/features/trips/model';

export const categoryIcons: Partial<Record<ExpenseCategory, LucideIcon>> = {
  'Vehicle rent': Bus,
  'Petrol / Diesel': Fuel,
  Parking: CircleParking,
  'Toll gate': Ticket,
  Food: Utensils,
  'Tea & snacks': Coffee,
  Accommodation: Hotel,
  'Darshan tickets': Ticket,
  Donation: HandHeart,
  'Vehicle repair': Wrench,
  Medical: HeartPulse,
};

export function ExpenseList({
  items,
  emptyTitle = 'No expenses yet',
}: {
  items: Expense[];
  emptyTitle?: string;
}) {
  if (!items.length) return <EmptyState title={emptyTitle} />;
  return (
    <AppCard spacing="rows">
      {items.map((expense, index) => (
        <Fragment key={expense.id}>
          {index > 0 ? <RowDivider /> : null}
          <DataRow
            icon={categoryIcons[expense.category] ?? ReceiptText}
            title={expense.title}
            subtitle={`${expense.place} · ${expense.category}`}
            detail={
              <>
                <AppText weight="semibold" align="right">
                  {money(expense.amount)}
                </AppText>
                <AppText variant="caption" color="secondary" align="right">
                  {displayDate(expense.date)}
                </AppText>
              </>
            }
            onPress={() =>
              router.push({
                pathname: '/expense/[id]',
                params: { id: expense.id },
              })
            }
          />
        </Fragment>
      ))}
    </AppCard>
  );
}
