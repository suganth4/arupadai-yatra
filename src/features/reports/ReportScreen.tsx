import { Clipboard, Printer, Wallet } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { Platform, View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Columns,
  InlineError,
  SectionHeading,
} from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { VelLogo } from '@/components/devotional/VelLogo';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppProgress } from '@/components/ui/AppProgress';
import { AppText } from '@/components/ui/AppText';
import { money } from '@/lib/format';
import { useYatra } from '@/store/yatra';
import { printReport, shareSummary } from './reportActions';
import { reportData, reportHtml } from './reportData';

export default function ReportScreen() {
  const { yatra, admin } = useYatra();
  const { dates, totals, lines, breakdown, tracking } = reportData(
    yatra,
    admin,
  );
  const [notice, setNotice] = useState<string | null>(null);
  const { busy, error, run } = useSubmit();

  async function print() {
    setNotice(null);
    try {
      await printReport(reportHtml(yatra, admin));
      return null;
    } catch {
      return Platform.OS === 'web'
        ? 'Allow pop-ups to open the printable report.'
        : 'Could not open the print dialog.';
    }
  }

  async function share() {
    setNotice(null);
    try {
      const text = [
        yatra.trip.name,
        dates,
        ...lines.map(([label, amount]) => `${label}: ${amount}`),
        ...(tracking.length
          ? [
              '',
              'Settlement tracking',
              ...tracking.map(([label, amount]) => `${label}: ${amount}`),
            ]
          : []),
      ].join('\n');
      setNotice(await shareSummary(yatra.trip.name, text));
      return null;
    } catch {
      return Platform.OS === 'web'
        ? 'Your browser could not copy the summary.'
        : 'Could not open the share menu.';
    }
  }

  return (
    <AppScreen title="Financial report" backTo="/more">
      <AppCard className="items-center gap-2 px-6 py-5">
        <VelLogo size={35} tone="gold" />
        <AppText variant="title" color="primary" language="ta" align="center">
          அறுபடை யாத்திரை
        </AppText>
        <AppText weight="semibold" align="center">
          {yatra.trip.name}
        </AppText>
        <AppText variant="caption" color="secondary" align="center">
          {dates}
        </AppText>
      </AppCard>
      <AppCard spacing="rows">
        {lines.map(([label, value], index) => (
          <Fragment key={label}>
            {index > 0 ? <RowDivider /> : null}
            <DataRow
              icon={Wallet}
              title={label}
              detail={
                <AppText weight="semibold" align="right">
                  {value}
                </AppText>
              }
            />
          </Fragment>
        ))}
      </AppCard>
      <SectionHeading title="Expense breakdown" />
      {breakdown.length ? (
        <AppCard>
          {breakdown.map(({ category, amount }) => (
            <View key={category} className="gap-1.5">
              <View className="flex-row justify-between gap-2">
                <AppText variant="small" weight="semibold" className="flex-1">
                  {category}
                </AppText>
                <AppText variant="small" weight="semibold">
                  {money(amount)}
                </AppText>
              </View>
              <AppProgress
                label={`${category} share of total expenses`}
                value={amount}
                max={totals.expenses}
              />
            </View>
          ))}
        </AppCard>
      ) : (
        <EmptyState title="No expenses recorded" />
      )}
      {tracking.length ? (
        <>
          <SectionHeading title="Settlement tracking" />
          <AppCard spacing="rows">
            {tracking.map(([label, amount], index) => (
              <Fragment key={index}>
                {index > 0 ? <RowDivider /> : null}
                <DataRow
                  icon={Wallet}
                  title={label}
                  detail={<AppText weight="semibold">{amount}</AppText>}
                />
              </Fragment>
            ))}
          </AppCard>
        </>
      ) : null}
      <InlineError message={error} />
      {notice ? (
        <AppText color="primary" accessibilityLiveRegion="polite">
          {notice}
        </AppText>
      ) : null}
      <Columns>
        <AppButton
          title="Print / Save PDF"
          size="sm"
          className="min-w-[145px] flex-1"
          disabled={busy}
          icon={<AppIcon icon={Printer} size={18} tone="surface" />}
          onPress={() => run(print)}
        />
        <AppButton
          title={Platform.OS === 'web' ? 'Copy summary' : 'Share summary'}
          size="sm"
          variant="secondary"
          className="min-w-[140px] flex-1"
          disabled={busy}
          icon={<AppIcon icon={Clipboard} size={18} />}
          onPress={() => run(share)}
        />
      </Columns>
    </AppScreen>
  );
}
