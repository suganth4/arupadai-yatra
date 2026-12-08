import { router } from 'expo-router';
import { CreditCard, Plus, Users, Wallet } from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { Pressable, View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Columns,
  InfoBanner,
  InlineError,
  SectionHeading,
} from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { ValueHero } from '@/components/common/ValueHero';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppModal } from '@/components/ui/AppModal';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppProgress } from '@/components/ui/AppProgress';
import { AppSearchBar } from '@/components/ui/AppSearchBar';
import { AppText } from '@/components/ui/AppText';
import { contributionStatus, summarize } from '@/features/trips/ledger';
import { devoteeLabel, familyMembers } from '@/features/trips/model';
import {
  displayDate,
  displayTime,
  dateValue,
  timeValue,
  money,
} from '@/lib/format';
import { issueLinkingCode, useYatra } from '@/store/yatra';

const statuses = [
  { label: 'All', value: 'all' },
  { label: 'Paid', value: 'paid' },
  { label: 'Partial', value: 'partial' },
  { label: 'Pending', value: 'pending' },
] as const;

export default function MembersScreen() {
  const { admin } = useYatra();
  return admin ? <Members /> : <MyPayments />;
}

function Members() {
  const { yatra, tripId, canEdit, remote } = useYatra();
  const totals = summarize(yatra);
  const [filter, setFilter] =
    useState<(typeof statuses)[number]['value']>('all');
  const [query, setQuery] = useState('');
  const linking = useSubmit();
  const [linkTarget, setLinkTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [linkPhone, setLinkPhone] = useState('');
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
          Collected / expected
        </AppText>
        <AppText variant="amount" color="primary">
          {money(totals.collected)}{' '}
          <AppText variant="small" color="secondary">
            / {money(totals.expected)}
          </AppText>
        </AppText>
        <AppProgress
          label="Collection progress"
          value={totals.expected - totals.pending}
          max={totals.expected}
        />
        <AppText variant="caption" color="secondary">
          {money(totals.pending)} pending · {yatra.members.length} devotees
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
      <AppButton
        title="Contribution history"
        variant="outline"
        onPress={() => router.push('/contributions')}
      />
      <SectionHeading title="Devotees" />
      {yatra.members.length ? (
        <>
          <AppSearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Search devotees"
          />
          <View
            className="flex-row flex-wrap gap-2"
            accessibilityLabel="Contribution status"
          >
            {statuses.map(({ label, value }) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: filter === value }}
                onPress={() => setFilter(value)}
                className={`min-h-[44px] justify-center rounded-full border px-4 ${filter === value ? 'border-primary bg-primary' : 'border-border bg-surface'}`}
              >
                <AppText
                  variant="small"
                  weight="semibold"
                  color={filter === value ? 'white' : 'secondary'}
                >
                  {label}
                </AppText>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
      <InlineError message={!linkTarget ? linking.error : null} />
      {members.length ? (
        <AppCard spacing="rows">
          {members.map((member, index) => {
            const paid = totals.paid.get(member.id) ?? 0;
            const child = member.type === 'CHILD';
            const linkable =
              canEdit && !child && !member.accountId && !member.phone;
            const expires = member.claim && new Date(member.claim.expiresAt);
            return (
              <Fragment key={member.id}>
                {index > 0 ? <RowDivider /> : null}
                <DataRow
                  initials={member.name.slice(0, 1)}
                  title={member.name}
                  subtitle={`${devoteeLabel(member, yatra.members)} · Expected ${money(member.due)} · ${child ? 'Guardian-managed' : member.accountId ? 'Account linked' : 'Not linked'}${member.phone ? ` · ${member.phone}` : ''}`}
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
                {remote && canEdit ? (
                  <AppButton
                    title="Edit devotee"
                    accessibilityLabel={`Edit devotee ${member.name}`}
                    size="sm"
                    variant="ghost"
                    onPress={() =>
                      router.push({
                        pathname: '/edit-member',
                        params: { id: member.id },
                      })
                    }
                  />
                ) : null}
                {linkable ? (
                  <View className="mb-2 items-end gap-1">
                    <AppButton
                      title={
                        member.claim ? 'Renew link code' : 'Generate link code'
                      }
                      size="sm"
                      variant="ghost"
                      disabled={linking.busy}
                      onPress={() => {
                        if (remote) {
                          setLinkPhone('');
                          setLinkTarget(member);
                        } else {
                          void linking.run(() =>
                            issueLinkingCode(tripId, member.id),
                          );
                        }
                      }}
                    />
                    {member.claim && expires ? (
                      <AppText selectable variant="caption" color="secondary">
                        {member.claim.code} · Expires{' '}
                        {displayDate(dateValue(expires))},{' '}
                        {displayTime(timeValue(expires))}
                      </AppText>
                    ) : null}
                  </View>
                ) : null}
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
      {linkTarget ? (
        <AppModal
          title={`Private linking code · ${linkTarget.name}`}
          visible
          onClose={() => setLinkTarget(null)}
        >
          <AppInput
            label="Devotee’s mobile number (+91)"
            value={linkPhone}
            keyboardType="phone-pad"
            maxLength={16}
            onChangeText={setLinkPhone}
            required
          />
          <InlineError message={linking.error} />
          <AppButton
            title="Generate code"
            loading={linking.busy}
            onPress={() =>
              linking.run(
                () => issueLinkingCode(tripId, linkTarget.id, linkPhone),
                () => setLinkTarget(null),
              )
            }
          />
        </AppModal>
      ) : null}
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

  const family = familyMembers(yatra, member);
  const { paid } = summarize(yatra);
  const collected = family.reduce(
    (sum, item) => sum + (paid.get(item.id) ?? 0),
    0,
  );
  const expected = family.reduce((sum, item) => sum + item.due, 0);

  return (
    <AppScreen title="My payments" tab>
      <ValueHero
        label="My contributions & linked children"
        value={money(collected)}
        caption={`Expected ${money(expected)}`}
      />
      {family.map((devotee) => {
        const pending = Math.max(0, devotee.due - (paid.get(devotee.id) ?? 0));
        const payments = yatra.payments
          .filter((payment) => payment.memberId === devotee.id)
          .reverse()
          .sort((a, b) => b.date.localeCompare(a.date));
        return (
          <AppCard key={devotee.id} spacing="rows">
            <AppText variant="subtitle" weight="semibold">
              {devotee.name} · {devotee.type === 'CHILD' ? 'Child' : 'Adult'}
            </AppText>
            <AppText variant="caption" color="secondary">
              {devoteeLabel(devotee, yatra.members)} · Expected{' '}
              {money(devotee.due)} · Pending {money(pending)}
            </AppText>
            {payments.length ? (
              payments.map((payment, index) => (
                <Fragment key={payment.id}>
                  {index > 0 ? <RowDivider /> : null}
                  <DataRow
                    icon={CreditCard}
                    title={payment.mode}
                    subtitle={`${displayDate(payment.date)}${payment.payerMemberId && payment.payerMemberId !== devotee.id ? ' · Guardian paid' : ''}${payment.reference ? ` · ${payment.reference}` : ''}`}
                    detail={
                      <AppText weight="semibold">
                        {money(payment.amount)}
                      </AppText>
                    }
                  />
                </Fragment>
              ))
            ) : (
              <AppText className="py-3" color="secondary">
                No payments recorded.
              </AppText>
            )}
          </AppCard>
        );
      })}
      <AppButton
        title="View my refunds / dues"
        variant="secondary"
        onPress={() => router.push('/settlement')}
      />
      <InfoBanner>
        Only the organizer can record contributions and refunds.
      </InfoBanner>
    </AppScreen>
  );
}
