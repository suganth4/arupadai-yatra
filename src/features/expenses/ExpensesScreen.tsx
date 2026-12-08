import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { SectionHeading } from '@/components/common/ScreenSections';
import { ValueHero } from '@/components/common/ValueHero';
import { AppButton } from '@/components/ui/AppButton';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppSearchBar } from '@/components/ui/AppSearchBar';
import { AppSelect } from '@/components/ui/AppSelect';
import { newestExpenses, summarize } from '@/features/trips/ledger';
import {
  expenseCategories,
  type ExpenseCategory,
} from '@/features/trips/model';
import { money, selectOptions } from '@/lib/format';
import { useYatra } from '@/store/yatra';
import { ExpenseList } from './ExpenseList';

export default function ExpensesScreen() {
  const { yatra, canEdit } = useYatra();
  const [category, setCategory] = useState<ExpenseCategory | 'All categories'>(
    'All categories',
  );
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase();
  const items = newestExpenses(
    yatra.expenses.filter(
      (expense) =>
        (category === 'All categories' || category === expense.category) &&
        `${expense.title} ${expense.place} ${expense.category}`
          .toLocaleLowerCase()
          .includes(term),
    ),
  );

  return (
    <AppScreen title="Expenses" tab>
      <ValueHero
        label="Total pilgrimage expenses"
        value={money(summarize(yatra).expenses)}
        caption={`${yatra.expenses.length} transactions`}
      />
      {canEdit ? (
        <AppButton
          title="Add expense"
          icon={<AppIcon icon={Plus} tone="surface" />}
          onPress={() => router.push('/add-expense')}
        />
      ) : null}
      <SectionHeading title="Transactions" />
      <AppSearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Search expenses"
      />
      <AppSelect
        label="Filter by category"
        options={selectOptions([
          'All categories',
          ...(yatra.remote
            ? new Set([
                ...yatra.remote.categories.map(({ name }) => name),
                ...yatra.expenses.map(({ category }) => category),
              ])
            : expenseCategories),
        ] as const)}
        value={category}
        onChange={setCategory}
      />
      <ExpenseList
        items={items}
        emptyTitle={
          term || category !== 'All categories'
            ? 'No matching expenses'
            : 'No expenses yet'
        }
      />
    </AppScreen>
  );
}
