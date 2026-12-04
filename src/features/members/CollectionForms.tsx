import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { EditAccess } from '@/components/common/EditAccess';
import { EmptyState } from '@/components/common/EmptyState';
import { AmountField, TripForm, useSubmit } from '@/components/common/TripForm';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { summarize } from '@/features/trips/ledger';
import { paymentModes, type PaymentMode } from '@/features/trips/model';
import {
  dateValue,
  mobileNumber,
  money,
  parseAmount,
  selectOptions,
} from '@/lib/format';
import { updateTrip, useYatra } from '@/store/yatra';

export function AddMemberScreen() {
  return (
    <EditAccess title="Add devotee">
      <MemberForm />
    </EditAccess>
  );
}

function MemberForm() {
  const { kind, yatra } = useYatra();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState(String(yatra.trip.contribution / 100));
  const { busy, error, run } = useSubmit();

  async function save() {
    const due = parseAmount(amount, true);
    const number = mobileNumber(phone);
    if (!name.trim()) return 'Enter the devotee’s name.';
    if (number && !/^(?:\+91)?\d{10}$/.test(number))
      return 'Enter a valid 10-digit mobile number or leave it blank.';
    if (due === null)
      return 'Enter a contribution of zero or more, using up to two decimal places.';
    const member = { id: randomUUID(), name: name.trim(), phone: number, due };
    return updateTrip(kind, (trip) => ({
      ...trip,
      members: [...trip.members, member],
    }));
  }

  return (
    <AppScreen title="Add devotee" backTo="/members">
      <TripForm
        label="Add devotee"
        busy={busy}
        error={error}
        onPress={() => run(save, () => router.dismissTo('/members'))}
      >
        <AppInput
          label="Devotee name"
          value={name}
          onChangeText={setName}
          maxLength={80}
          required
        />
        <AppInput
          label="Mobile number (optional)"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={16}
          placeholder="+91"
        />
        <AmountField
          label="Expected contribution (₹)"
          value={amount}
          onChangeText={setAmount}
        />
      </TripForm>
    </AppScreen>
  );
}

export function RecordPaymentScreen() {
  return (
    <EditAccess title="Record payment">
      <PaymentForm />
    </EditAccess>
  );
}

function PaymentForm() {
  const { member } = useLocalSearchParams<{ member?: string }>();
  const { kind, yatra } = useYatra();
  const [memberId, setMemberId] = useState(
    yatra.members.find((item) => item.id === member)?.id ?? '',
  );
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date());
  const [mode, setMode] = useState<PaymentMode>('Cash');
  const [reference, setReference] = useState('');
  const { busy, error, run } = useSubmit();
  const totals = summarize(yatra);

  async function save() {
    const paise = parseAmount(amount);
    if (!memberId) return 'Select a devotee.';
    if (paise === null)
      return 'Enter a payment greater than zero, using up to two decimal places.';
    const payment = {
      id: randomUUID(),
      memberId,
      amount: paise,
      date: dateValue(date),
      mode,
      reference: reference.trim(),
    };
    return updateTrip(kind, (trip) =>
      trip.members.some((item) => item.id === memberId)
        ? { ...trip, payments: [...trip.payments, payment] }
        : 'This devotee is no longer in the yatra.',
    );
  }

  return (
    <AppScreen title="Record payment" backTo="/members">
      {yatra.members.length ? (
        <TripForm
          label="Record payment"
          busy={busy}
          error={error}
          onPress={() => run(save, () => router.dismissTo('/members'))}
        >
          <AppSelect
            label="Devotee"
            value={memberId}
            onChange={setMemberId}
            required
            options={yatra.members.map((item) => ({
              value: item.id,
              label: `${item.name} · ${money(Math.max(0, item.due - (totals.paid.get(item.id) ?? 0)))} due`,
            }))}
          />
          <AmountField value={amount} onChangeText={setAmount} featured />
          <AppDatePicker label="Payment date" value={date} onChange={setDate} />
          <AppSelect
            label="Payment mode"
            options={selectOptions(paymentModes)}
            value={mode}
            onChange={setMode}
          />
          <AppInput
            label="Reference (optional)"
            value={reference}
            onChangeText={setReference}
            maxLength={120}
          />
        </TripForm>
      ) : (
        <EmptyState
          title="Add a devotee first"
          description="A payment needs to be linked to a devotee."
          actionLabel="Add devotee"
          onAction={() => router.replace('/add-member')}
        />
      )}
    </AppScreen>
  );
}
