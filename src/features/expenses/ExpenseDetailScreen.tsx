import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import {
  CalendarDays,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  Wallet,
} from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EmptyState } from '@/components/common/EmptyState';
import { InlineError } from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { ValueHero } from '@/components/common/ValueHero';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppModal } from '@/components/ui/AppModal';
import { AppText } from '@/components/ui/AppText';
import { displayDate, displayTime, money } from '@/lib/format';
import { updateTrip, useYatra } from '@/store/yatra';
import { receiptUri, removeReceipt } from './receipts';

export default function ExpenseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { kind, yatra, canEdit, admin, member } = useYatra();
  const expense = yatra.expenses.find((item) => item.id === id);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptError, setReceiptError] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useSubmit();

  if (!expense)
    return (
      <AppScreen title="Expense details" backTo="/expenses">
        <EmptyState title="Expense not found" />
      </AppScreen>
    );

  const payer =
    expense.payerId === null
      ? 'Group funds'
      : admin || member?.id === expense.payerId
        ? (yatra.members.find((item) => item.id === expense.payerId)?.name ??
          'Devotee')
        : 'Devotee’s personal funds';

  function remove() {
    void run(
      async () => {
        const failure = await updateTrip(kind, (trip) => ({
          ...trip,
          expenses: trip.expenses.filter((item) => item.id !== id),
        }));
        if (!failure) await removeReceipt(expense?.receipt);
        return failure;
      },
      () => {
        setConfirm(false);
        if (router.canGoBack()) router.back();
        else router.replace('/expenses');
      },
    );
  }

  const rows = [
    { icon: MapPin, label: 'Place', value: expense.place },
    { icon: CalendarDays, label: 'Date', value: displayDate(expense.date) },
    { icon: Clock, label: 'Time', value: displayTime(expense.time) },
    { icon: Wallet, label: 'Paid by', value: payer },
    { icon: CreditCard, label: 'Payment mode', value: expense.mode },
    ...(expense.notes
      ? [{ icon: FileText, label: 'Notes', value: expense.notes }]
      : []),
  ];

  return (
    <AppScreen title="Expense details" backTo="/expenses">
      <ValueHero
        label={expense.category}
        value={money(expense.amount)}
        caption={expense.title}
      />
      <AppCard spacing="rows">
        {rows.map(({ icon, label, value }, index) => (
          <Fragment key={label}>
            {index > 0 ? <RowDivider /> : null}
            <DataRow icon={icon} title={label} subtitle={value} />
          </Fragment>
        ))}
        {admin || member?.id === expense.payerId ? (
          <>
            <RowDivider />
            <DataRow
              icon={FileText}
              title="Receipt"
              subtitle={expense.receipt?.name ?? 'No photo attached'}
              onPress={
                expense.receipt
                  ? () => {
                      setReceiptError(false);
                      setShowReceipt(true);
                    }
                  : undefined
              }
            />
          </>
        ) : null}
      </AppCard>

      {canEdit ? (
        <>
          <AppButton
            title="Edit expense"
            onPress={() =>
              router.push({ pathname: '/edit-expense', params: { id } })
            }
          />
          <AppButton
            title="Delete expense"
            variant="danger"
            onPress={() => setConfirm(true)}
          />
          <ConfirmDialog
            visible={confirm}
            title="Delete this expense?"
            message={
              error ||
              `“${expense.title}” will be removed from the ledger and settlement.`
            }
            confirmLabel="Delete expense"
            destructive
            loading={busy}
            onCancel={() => setConfirm(false)}
            onConfirm={remove}
          />
        </>
      ) : null}

      {expense.receipt && showReceipt ? (
        <AppModal
          title="Receipt photo"
          visible={showReceipt}
          onClose={() => setShowReceipt(false)}
        >
          <InlineError
            message={receiptError ? 'Could not open this photo.' : null}
          />
          <Image
            source={receiptUri(expense.receipt)}
            style={{ width: '100%', height: 320 }}
            contentFit="contain"
            accessibilityLabel="Receipt photo"
            onError={() => setReceiptError(true)}
          />
          <AppText variant="caption" color="secondary">
            {expense.receipt.name}
          </AppText>
        </AppModal>
      ) : null}
    </AppScreen>
  );
}
