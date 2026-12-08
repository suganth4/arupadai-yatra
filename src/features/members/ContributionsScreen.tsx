import { router } from 'expo-router';
import { Fragment } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { displayDate, money } from '@/lib/format';
import { useYatra } from '@/store/yatra';

export default function ContributionsScreen() {
  const { yatra, admin, remote, canEdit } = useYatra();
  const members = new Map(yatra.members.map(({ id, name }) => [id, name]));
  const payments = [...yatra.payments].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  return (
    <AppScreen title="Contribution history" backTo="/members">
      {!admin || !payments.length ? (
        <EmptyState
          title={
            admin ? 'No contributions recorded' : 'Organizer access required'
          }
        />
      ) : (
        <AppCard spacing="rows">
          {payments.map((payment, index) => (
            <Fragment key={payment.id}>
              {index ? <RowDivider /> : null}
              <DataRow
                title={members.get(payment.memberId) ?? 'Devotee'}
                subtitle={[
                  displayDate(payment.date),
                  payment.mode,
                  payment.reference,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                detail={
                  <AppText weight="semibold">{money(payment.amount)}</AppText>
                }
                onPress={
                  remote && canEdit
                    ? () =>
                        router.push({
                          pathname: '/edit-payment',
                          params: { id: payment.id },
                        })
                    : undefined
                }
              />
            </Fragment>
          ))}
        </AppCard>
      )}
    </AppScreen>
  );
}
