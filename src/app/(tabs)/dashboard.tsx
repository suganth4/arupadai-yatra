import { router } from 'expo-router';
import { Plus, ReceiptText, Users, Wallet } from 'lucide-react-native';
import { View } from 'react-native';
import { HeaderAction } from '@/components/common/AppHeader';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import {
  Columns,
  InfoBanner,
  SectionHeading,
  StatTile,
} from '@/components/common/ScreenSections';
import { HeroBreakdown, ValueHero } from '@/components/common/ValueHero';
import { TempleProgress } from '@/components/devotional/TempleProgress';
import { VelLogo } from '@/components/devotional/VelLogo';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { ExpenseList } from '@/features/expenses/ExpenseList';
import { newestExpenses, summarize } from '@/features/trips/ledger';
import { temples } from '@/features/trips/model';
import { dateRange, money } from '@/lib/format';
import { useYatra } from '@/store/yatra';

export default function Dashboard() {
  const { yatra, member, account, admin, canEdit } = useYatra();
  const totals = summarize(yatra);
  const paid = member ? (totals.paid.get(member.id) ?? 0) : 0;
  const due = member?.due ?? 0;

  return (
    <AppScreen
      tab
      title={`வணக்கம், ${account?.name ?? (admin ? 'Admin' : 'பக்தரே!')}`}
      subtitle="வெற்றிவேல் முருகனுக்கு அரோகரா!"
      language="ta"
      right={
        <HeaderAction
          label="Open More"
          onPress={() => router.navigate('/more')}
        >
          <VelLogo size={23} />
        </HeaderAction>
      }
    >
      <View className="gap-1 px-0.5">
        <AppText variant="caption" color="secondary">
          {dateRange(yatra.trip.start, yatra.trip.end)}
        </AppText>
        <AppText variant="title" color="primary" weight="bold">
          {yatra.trip.name}
        </AppText>
      </View>
      {yatra.trip.closed ? (
        <InfoBanner>This yatra is completed and locked.</InfoBanner>
      ) : yatra.settlement ? (
        <InfoBanner>Final settlement is in progress.</InfoBanner>
      ) : null}
      {admin ? (
        <>
          <ValueHero
            label="Available group funds"
            value={money(totals.balance)}
          >
            <HeroBreakdown
              items={[
                { label: 'Collected', value: money(totals.collected) },
                { label: 'Total expenses', value: money(totals.expenses) },
              ]}
            />
          </ValueHero>
          <Columns>
            <StatTile
              label="Devotees"
              value={String(yatra.members.length)}
              icon={Users}
            />
            <StatTile
              label="Pending collection"
              value={money(totals.pending)}
              warning={totals.pending > 0}
            />
          </Columns>
          {canEdit ? (
            <Columns>
              <AppButton
                title="Add expense"
                size="sm"
                className="min-w-[135px] flex-1"
                icon={<AppIcon icon={Plus} size={18} tone="surface" />}
                onPress={() => router.push('/add-expense')}
              />
              <AppButton
                title="Collect amount"
                variant="secondary"
                size="sm"
                className="min-w-[145px] flex-1"
                icon={<AppIcon icon={Wallet} size={18} />}
                onPress={() => router.push('/record-payment')}
              />
            </Columns>
          ) : null}
        </>
      ) : (
        <ValueHero
          label={`My contribution${member ? ` · ${member.name}` : ''}`}
          value={money(paid)}
        >
          <HeroBreakdown
            items={[
              { label: 'Expected', value: money(due) },
              { label: 'Pending', value: money(Math.max(0, due - paid)) },
            ]}
          />
        </ValueHero>
      )}
      <TempleProgress
        completed={totals.visited}
        total={temples.length}
        onPress={() => router.navigate('/yatra')}
      />
      {!admin ? (
        <AppCard spacing="rows">
          <AppText variant="subtitle" weight="semibold">
            Group financial summary
          </AppText>
          <DataRow
            icon={Wallet}
            title="Collected"
            detail={
              <AppText weight="semibold">{money(totals.collected)}</AppText>
            }
          />
          <RowDivider />
          <DataRow
            icon={ReceiptText}
            title="Total expenses"
            detail={
              <AppText weight="semibold">{money(totals.expenses)}</AppText>
            }
          />
          <RowDivider />
          <DataRow
            icon={Wallet}
            title="Available group funds"
            detail={
              <AppText weight="semibold">{money(totals.balance)}</AppText>
            }
          />
        </AppCard>
      ) : null}
      <View className="gap-2">
        <SectionHeading
          title="Recent expenses"
          action="View all"
          onPress={() => router.navigate('/expenses')}
        />
        <ExpenseList items={newestExpenses(yatra.expenses).slice(0, 3)} />
      </View>
    </AppScreen>
  );
}
