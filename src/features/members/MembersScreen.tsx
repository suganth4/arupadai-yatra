import { router } from 'expo-router';
import { CreditCard, Plus, Users, Wallet } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Columns,
  SectionHeading,
  StatTile,
} from '@/components/common/ScreenSections';
import { ValueHero } from '@/components/common/ValueHero';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppProgress } from '@/components/ui/AppProgress';
import { AppSearchBar } from '@/components/ui/AppSearchBar';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppText } from '@/components/ui/AppText';
import { contributionStatus, summarize } from '@/features/trips/ledger';
import { displayDate, money } from '@/lib/format';
import { useYatra } from '@/store/yatra';

const statuses = [
  { label: 'All statuses', value: 'all' },
  { label: 'Paid', value: 'paid' },
  { label: 'Partial', value: 'partial' },
  { label: 'Pending', value: 'pending' },
] as const;

export default function MembersScreen() {
  const { admin } = useYatra();
  return admin ? <Members /> : <MyPayments />;
}

function Members() {
  const { yatra, canEdit } = useYatra();
  const totals = summarize(yatra);
  const [filter, setFilter] =
    useState<(typeof statuses)[number]['value']>('all');
  const [query, setQuery] = useState('');
  const term = query.trim().toLocaleLowerCase();
  const members = yatra.members.filter(
    (member) =>
      (filter === 'all' ||
        contributionStatus(member.due, totals.paid.get(member.id) ?? 0) ===
          filter) &&
      member.name.toLocaleLowerCase().includes(term),
  );

  return (
    <AppScreen title="Members" tab>
      <AppCard className="gap-2.5">
        <AppText variant="small" color="secondary">
          Collected toward expected contributions
        </AppText>
        <AppText variant="amount" color="primary">
          {money(totals.collected)}
        </AppText>
        <AppProgress
          label="Collection progress"
          value={totals.expected - totals.pending}
          max={totals.expected}
        />
        <AppText variant="caption" color="secondary">
          {money(totals.expected)} expected · {money(totals.pending)} pending ·{' '}
          {yatra.members.length} devotees
        </AppText>
      </AppCard>
      {canEdit ? (
        <Columns>
          <AppButton
            title="Add devotee"
            size="sm"
            className="min-w-[135px] flex-1"
            icon={<AppIcon icon={Plus} size={18} tone="surface" />}
            onPress={() => router.push('/add-member')}
          />
          <AppButton
            title="Record payment"
            variant="secondary"
            size="sm"
            className="min-w-[145px] flex-1"
            icon={<AppIcon icon={Wallet} size={18} />}
            onPress={() => router.push('/record-payment')}
          />
        </Columns>
      ) : null}
      <SectionHeading title="Devotees" />
      {yatra.members.length ? (
        <>
          <AppSearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search devotees"
          />
          <AppSelect
            label="Contribution status"
            value={filter}
            onChange={setFilter}
            options={statuses}
          />
        </>
      ) : null}
      {members.length ? (
        <AppCard spacing="rows">
          {members.map((member, index) => {
            const paid = totals.paid.get(member.id) ?? 0;
            return (
              <Fragment key={member.id}>
                {index > 0 ? <RowDivider /> : null}
                <DataRow
                  initials={member.name.slice(0, 1)}
                  title={member.name}
                  subtitle={`Expected ${money(member.due)}${member.phone ? ` · ${member.phone}` : ''}`}
                  detail={
                    <>
                      <AppText weight="semibold">{money(paid)}</AppText>
                      <AppBadge status={contributionStatus(member.due, paid)} />
                    </>
                  }
                  onPress={
                    canEdit
                      ? () =>
                          router.push({
                            pathname: '/record-payment',
                            params: { member: member.id },
                          })
                      : undefined
                  }
                />
              </Fragment>
            );
          })}
        </AppCard>
      ) : (
        <EmptyState
          title={
            yatra.members.length ? 'No matching devotees' : 'No devotees yet'
          }
          description={
            yatra.members.length
              ? 'Try another name or contribution status.'
              : 'Add devotees to start tracking contributions.'
          }
          icon={<AppIcon icon={Users} size={25} />}
        />
      )}
    </AppScreen>
  );
}

function MyPayments() {
  const { yatra, member } = useYatra();
  if (!member)
    return (
      <AppScreen title="My payments" tab>
        <EmptyState title="Member record unavailable" />
      </AppScreen>
    );

  const paid = summarize(yatra).paid.get(member.id) ?? 0;
  const payments = yatra.payments
    .filter((item) => item.memberId === member.id)
    .slice()
    .reverse()
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <AppScreen title="My payments" tab>
      <ValueHero label={`My contribution · ${member.name}`} value={money(paid)}>
        <AppBadge status={contributionStatus(member.due, paid)} />
      </ValueHero>
      <Columns>
        <StatTile label="Expected" value={money(member.due)} />
        <StatTile
          label="Pending"
          value={money(Math.max(0, member.due - paid))}
          warning={paid < member.due}
        />
      </Columns>
      <SectionHeading title="Payment history" />
      {payments.length ? (
        <AppCard spacing="rows">
          {payments.map((payment, index) => (
            <Fragment key={payment.id}>
              {index > 0 ? <RowDivider /> : null}
              <DataRow
                icon={CreditCard}
                title={payment.mode}
                subtitle={`${displayDate(payment.date)}${payment.reference ? ` · ${payment.reference}` : ''}`}
                detail={
                  <AppText weight="semibold">{money(payment.amount)}</AppText>
                }
              />
            </Fragment>
          ))}
        </AppCard>
      ) : (
        <EmptyState title="No payments recorded" />
      )}
    </AppScreen>
  );
}
