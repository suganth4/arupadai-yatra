import { Image } from 'expo-image';
import { openURL } from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import {
  CalendarDays,
  Clock,
  CreditCard,
  FileText,
  MapPin,
  Wallet,
} from 'lucide-react-native';
import { Fragment, useEffect, useState } from 'react';
import { Platform } from 'react-native';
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
import { apiMessage, write } from '@/lib/api/client';
import { mutateBackendTrip, updateTrip, useYatra } from '@/store/yatra';
import { getReceiptDownload, useBackendReceipt } from './backendReceipts';
import { receiptUri, removeReceipt } from './receipts';

export default function ExpenseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tripId, yatra, canEdit, admin, member, remote } = useYatra();
  const expense = yatra.expenses.find((item) => item.id === id);
  const canViewReceipt = admin || (member && member.id === expense?.payerId);
  const serverReceipt = useBackendReceipt(
    tripId,
    remote && canViewReceipt ? expense?.id : undefined,
    expense?.version,
  );
  const [receiptSource, setReceiptSource] = useState<string>();
  const [receiptFailure, setReceiptFailure] = useState<string | null>(null);
  const receiptSubmit = useSubmit();
  useEffect(() => {
    if (Platform.OS === 'web' && receiptSource?.startsWith('blob:'))
      return () => URL.revokeObjectURL(receiptSource);
  }, [receiptSource]);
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

  function viewReceipt() {
    if (!expense) return;
    setReceiptFailure(null);
    setReceiptError(false);
    if (remote && serverReceipt.receipt) {
      const receipt = serverReceipt.receipt;
      void receiptSubmit.run(async () => {
        try {
          const { url } = await getReceiptDownload(
            tripId,
            expense.id,
            receipt.id,
          );
          if (receipt.mimeType === 'application/pdf') await openURL(url);
          else if (Platform.OS === 'web') {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Could not open this receipt.');
            setReceiptSource(URL.createObjectURL(await response.blob()));
          } else setReceiptSource(url);
          return null;
        } catch (error) {
          setReceiptFailure(apiMessage(error));
          return null;
        }
      });
    } else if (expense.receipt) {
      setReceiptSource(receiptUri(expense.receipt));
    }
  }

  function remove() {
    void run(
      async () => {
        if (remote && expense?.version !== undefined)
          return mutateBackendTrip(tripId, () =>
            write(`/trips/${tripId}/expenses/${expense.id}/void`, 'POST', {
              expectedVersion: expense.version,
              reason: 'Voided by organizer',
            }),
          );
        const failure = await updateTrip(tripId, (trip) => ({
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
        {canViewReceipt ? (
          <>
            <RowDivider />
            <DataRow
              icon={FileText}
              title="Receipt"
              subtitle={
                serverReceipt.loading
                  ? 'Loading receipt…'
                  : serverReceipt.error
                    ? 'Could not load receipt. Tap to retry.'
                    : (serverReceipt.receipt?.originalName ??
                      expense.receipt?.name ??
                      'No photo attached')
              }
              onPress={
                serverReceipt.error
                  ? serverReceipt.retry
                  : !receiptSubmit.busy &&
                      (serverReceipt.receipt || expense.receipt)
                    ? viewReceipt
                    : undefined
              }
            />
          </>
        ) : null}
      </AppCard>

      <InlineError message={receiptFailure} />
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

      {receiptSource ? (
        <AppModal
          title="Receipt photo"
          visible
          onClose={() => setReceiptSource(undefined)}
        >
          <InlineError
            message={receiptError ? 'Could not open this photo.' : null}
          />
          <Image
            source={receiptSource}
            cachePolicy={remote ? 'none' : undefined}
            style={{ width: '100%', height: 320 }}
            contentFit="contain"
            accessibilityLabel="Receipt photo"
            onError={() => setReceiptError(true)}
          />
          <AppText variant="caption" color="secondary">
            {serverReceipt.receipt?.originalName ?? expense.receipt?.name}
          </AppText>
        </AppModal>
      ) : null}
    </AppScreen>
  );
}
