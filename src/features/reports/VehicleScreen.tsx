import { Bus, Users } from 'lucide-react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { SectionHeading } from '@/components/common/ScreenSections';
import { ValueHero } from '@/components/common/ValueHero';
import { AppCard } from '@/components/ui/AppCard';
import { ExpenseList } from '@/features/expenses/ExpenseList';
import { newestExpenses } from '@/features/trips/ledger';
import { vehicleCategories } from '@/features/trips/model';
import { money } from '@/lib/format';
import { useYatra } from '@/store/yatra';

export default function VehicleScreen() {
  const { yatra, admin } = useYatra();
  const vehicle = yatra.remote
    ? new Set(
        yatra.remote.categories
          .filter((category) => category.isVehicleExpense)
          .map(({ name }) => name),
      )
    : vehicleCategories;
  const expenses = newestExpenses(
    yatra.expenses.filter((item) => vehicle.has(item.category)),
  );

  return (
    <AppScreen title="Vehicle expenses" backTo="/more">
      <ValueHero
        label="Vehicle expenses"
        value={money(expenses.reduce((total, item) => total + item.amount, 0))}
        caption={`${expenses.length} transactions`}
      />
      <AppCard spacing="rows">
        <DataRow
          icon={Bus}
          title="Vehicle"
          subtitle={yatra.trip.vehicle || 'Not set'}
        />
        {admin ? (
          <>
            <RowDivider />
            <DataRow
              icon={Users}
              title="Driver"
              subtitle={yatra.trip.driver || 'Not set'}
            />
          </>
        ) : null}
      </AppCard>
      <SectionHeading title="Travel transactions" />
      <ExpenseList items={expenses} emptyTitle="No vehicle expenses yet" />
    </AppScreen>
  );
}
