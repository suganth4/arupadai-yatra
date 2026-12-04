import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import type { ImagePickerAsset } from 'expo-image-picker';
import { Paperclip } from 'lucide-react-native';
import { useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { EditAccess } from '@/components/common/EditAccess';
import { EmptyState } from '@/components/common/EmptyState';
import {
  AmountField,
  TripDateTimeFields,
  TripForm,
  useSubmit,
} from '@/components/common/TripForm';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppText } from '@/components/ui/AppText';
import {
  expenseCategories,
  expenseModes,
  type Expense,
  type ExpenseCategory,
  type ExpenseMode,
} from '@/features/trips/model';
import {
  dateValue,
  localDate,
  parseAmount,
  selectOptions,
  timeValue,
} from '@/lib/format';
import { updateTrip, useYatra } from '@/store/yatra';
import { chooseReceipt, removeReceipt, saveReceipt } from './receipts';

export default function ExpenseFormScreen({
  editing = false,
}: {
  editing?: boolean;
}) {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { yatra } = useYatra();
  const expense = editing
    ? yatra.expenses.find((item) => item.id === id)
    : undefined;
  const title = editing ? 'Edit expense' : 'Add expense';

  return (
    <EditAccess title={title}>
      {editing && !expense ? (
        <AppScreen title={title} backTo="/expenses">
          <EmptyState title="Expense not found" />
        </AppScreen>
      ) : (
        <ExpenseForm
          key={expense?.id ?? 'new'}
          expense={expense}
          title={title}
        />
      )}
    </EditAccess>
  );
}

function ExpenseForm({ expense, title }: { expense?: Expense; title: string }) {
  const { kind, yatra } = useYatra();
  const [amount, setAmount] = useState(
    expense ? String(expense.amount / 100) : '',
  );
  const [category, setCategory] = useState<ExpenseCategory>(
    expense?.category ?? 'Petrol / Diesel',
  );
  const [name, setName] = useState(expense?.title ?? '');
  const [place, setPlace] = useState(expense?.place ?? '');
  const [when, setWhen] = useState(() =>
    expense ? localDate(expense.date, expense.time) : new Date(),
  );
  const [payer, setPayer] = useState(expense?.payerId ?? 'group');
  const [mode, setMode] = useState<ExpenseMode>(expense?.mode ?? 'Cash');
  const [notes, setNotes] = useState(expense?.notes ?? '');
  const [attachment, setAttachment] = useState<ImagePickerAsset | null>(null);
  const [clearReceipt, setClearReceipt] = useState(false);
  const [pickerError, setPickerError] = useState('');
  const { busy, error, run } = useSubmit();
  const receiptName = attachment
    ? attachment.fileName || 'Receipt photo'
    : clearReceipt
      ? undefined
      : expense?.receipt?.name;

  async function attach() {
    setPickerError('');
    try {
      const asset = await chooseReceipt();
      if (asset) setAttachment(asset);
    } catch {
      setPickerError('Could not open your photo library.');
    }
  }

  async function save() {
    const paise = parseAmount(amount);
    if (paise === null)
      return 'Enter an amount greater than zero, using up to two decimal places.';
    if (!name.trim() || !place.trim())
      return 'Enter an expense title and place.';

    let receipt = clearReceipt ? undefined : expense?.receipt;
    if (attachment) {
      try {
        receipt = await saveReceipt(attachment);
      } catch (problem) {
        return problem instanceof Error &&
          problem.message.startsWith('Choose a receipt')
          ? problem.message
          : 'Could not save the receipt photo. Try choosing it again.';
      }
    }

    const updated: Expense = {
      id: expense?.id ?? randomUUID(),
      title: name.trim(),
      place: place.trim(),
      amount: paise,
      category,
      date: dateValue(when),
      time: timeValue(when),
      payerId: payer === 'group' ? null : payer,
      mode,
      notes: notes.trim(),
      receipt,
    };
    const failure = await updateTrip(kind, (trip) => {
      if (
        updated.payerId &&
        !trip.members.some((member) => member.id === updated.payerId)
      )
        return 'Select a current devotee or group funds.';
      if (expense && !trip.expenses.some((item) => item.id === expense.id))
        return 'This expense no longer exists.';
      return {
        ...trip,
        expenses: expense
          ? trip.expenses.map((item) =>
              item.id === expense.id ? updated : item,
            )
          : [...trip.expenses, updated],
      };
    });

    if (failure && attachment) await removeReceipt(receipt);
    if (!failure && receipt !== expense?.receipt)
      await removeReceipt(expense?.receipt);
    return failure;
  }

  return (
    <AppScreen title={title} backTo="/expenses">
      <TripForm
        label="Save expense"
        busy={busy}
        error={error}
        onPress={() =>
          run(save, () => {
            if (expense && router.canGoBack()) router.back();
            else router.dismissTo('/expenses');
          })
        }
      >
        <AmountField value={amount} onChangeText={setAmount} featured />
        <AppSelect
          label="Category"
          options={selectOptions(expenseCategories)}
          value={category}
          onChange={setCategory}
        />
        <AppInput
          label="Expense title"
          value={name}
          onChangeText={setName}
          maxLength={100}
          required
        />
        <AppInput
          label="Place or shop"
          value={place}
          onChangeText={setPlace}
          maxLength={100}
          required
        />
        <TripDateTimeFields value={when} onChange={setWhen} />
        <AppSelect
          label="Paid by"
          value={payer}
          onChange={setPayer}
          options={[
            { value: 'group', label: 'Group funds' },
            ...yatra.members.map((member) => ({
              value: member.id,
              label: `${member.name} (personal funds)`,
            })),
          ]}
        />
        <AppSelect
          label="Payment mode"
          options={selectOptions(expenseModes)}
          value={mode}
          onChange={setMode}
        />
        <AppInput
          label="Notes (optional)"
          value={notes}
          onChangeText={setNotes}
          maxLength={500}
          multiline
        />
        <AppCard>
          <AppText weight="semibold">Receipt photo (optional)</AppText>
          {receiptName ? (
            <AppText variant="small" color="secondary">
              {receiptName}
            </AppText>
          ) : null}
          {pickerError ? (
            <AppText variant="small" color="danger">
              {pickerError}
            </AppText>
          ) : null}
          <AppButton
            title={receiptName ? 'Replace photo' : 'Choose photo'}
            variant="outline"
            size="sm"
            disabled={busy}
            onPress={attach}
            icon={<AppIcon icon={Paperclip} size={18} />}
          />
          {receiptName ? (
            <AppButton
              title="Remove photo"
              variant="ghost"
              size="sm"
              disabled={busy}
              onPress={() => {
                setAttachment(null);
                setClearReceipt(true);
              }}
            />
          ) : null}
        </AppCard>
      </TripForm>
    </AppScreen>
  );
}
