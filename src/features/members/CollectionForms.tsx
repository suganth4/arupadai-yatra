import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { EditAccess } from '@/components/common/EditAccess';
import { ReasonAction } from '@/components/common/ReasonAction';
import { EmptyState } from '@/components/common/EmptyState';
import { InfoBanner } from '@/components/common/ScreenSections';
import { AmountField, TripForm, useSubmit } from '@/components/common/TripForm';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { summarize } from '@/features/trips/ledger';
import {
  childContribution,
  expenseModes,
  paymentModes,
  type Member,
  type Payment,
} from '@/features/trips/model';
import {
  dateValue,
  localDate,
  mobileNumber,
  money,
  parseAmount,
  selectOptions,
} from '@/lib/format';
import {
  removeMember,
  saveMember,
  saveCollection,
  voidCollection,
} from '@/lib/api/trips';
import { mutateBackendTrip, updateTrip, useYatra } from '@/store/yatra';

export function AddMemberScreen() {
  return (
    <EditAccess title="Add devotee">
      <MemberForm />
    </EditAccess>
  );
}

export function EditMemberScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { yatra, remote } = useYatra();
  const member = remote && yatra.members.find((entry) => entry.id === id);
  return (
    <EditAccess title="Edit devotee">
      {member && member.version !== undefined ? (
        <MemberForm key={member.id} record={member} />
      ) : (
        <AppScreen title="Edit devotee" backTo="/members">
          <EmptyState title="Devotee unavailable" />
        </AppScreen>
      )}
    </EditAccess>
  );
}

function MemberForm({ record }: { record?: Member }) {
  const [initial] = useState(record);
  const { tripId, yatra, remote } = useYatra();
  const [name, setName] = useState(initial?.name ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [type, setType] = useState<NonNullable<Member['type']>>(
    initial?.type ?? 'ADULT',
  );
  const [guardianId, setGuardianId] = useState(initial?.guardianId ?? '');
  const [amount, setAmount] = useState(
    String((initial?.due ?? yatra.trip.contribution) / 100),
  );
  const { busy, error, run } = useSubmit();
  const child = type === 'CHILD';
  const adults = yatra.members.filter(
    (member) => member.type !== 'CHILD' && member.id !== initial?.id,
  );
  const version = initial?.version;
  const title = initial ? 'Edit devotee' : 'Add devotee';

  function changeType(next: NonNullable<Member['type']>) {
    if (next === type) return;
    setType(next);
    setGuardianId('');
    setPhone('');
    setAmount(
      String(
        (next === 'CHILD'
          ? childContribution(yatra.trip)
          : yatra.trip.contribution) / 100,
      ),
    );
  }

  async function save() {
    const due = parseAmount(amount, true);
    const number = mobileNumber(phone);
    if (!name.trim()) return 'Enter the devotee’s name.';
    if (!child && number && !/^\d{10}$/.test(number))
      return 'Enter a valid 10-digit mobile number or leave it blank.';
    if (due === null)
      return 'Enter a contribution of zero or more, using up to two decimal places.';
    if (child && !guardianId) return 'Select an adult guardian for this child.';
    const member: Member = {
      id: initial?.id ?? randomUUID(),
      version,
      name: name.trim(),
      phone: child ? '' : number,
      due,
      type,
      guardianId: child ? guardianId : undefined,
    };
    if (remote)
      return mutateBackendTrip(tripId, () => saveMember(tripId, member));
    return updateTrip(tripId, (trip) => {
      if (
        child &&
        !trip.members.some(
          (item) => item.id === guardianId && item.type !== 'CHILD',
        )
      )
        return 'Select an adult guardian for this child.';
      if (
        !child &&
        number &&
        trip.members.some((item) => mobileNumber(item.phone) === number)
      )
        return 'This mobile number is already on the devotee list.';
      return { ...trip, members: [...trip.members, member] };
    });
  }

  return (
    <AppScreen title={title} backTo="/members">
      <TripForm
        label={initial ? 'Save devotee' : 'Add devotee'}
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
        <AppSelect
          label="Devotee type"
          value={type}
          onChange={changeType}
          disabled={Boolean(initial?.accountId) || initial?.role === 'ADMIN'}
          options={[
            { label: 'Adult / parent', value: 'ADULT' },
            { label: 'Child', value: 'CHILD' },
          ]}
        />
        {child ? (
          <AppSelect
            label="Guardian"
            value={guardianId}
            onChange={setGuardianId}
            required
            disabled={!adults.length}
            placeholder={
              adults.length
                ? 'Select adult guardian'
                : 'Add an adult guardian first'
            }
            options={adults.map((adult) => ({
              value: adult.id,
              label: adult.name,
            }))}
          />
        ) : (
          <AppInput
            label="Mobile number (optional)"
            value={phone}
            editable={!initial?.accountId}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={16}
            placeholder="+91"
          />
        )}
        <AmountField
          label="Expected contribution (₹)"
          value={amount}
          onChangeText={setAmount}
        />
        <InfoBanner>
          Adults count as two shares and children as one. Add the guardian
          first. Children use their guardian’s account.
        </InfoBanner>
      </TripForm>
      {initial && initial.role !== 'ADMIN' && version !== undefined ? (
        <ReasonAction
          label="Remove devotee"
          task={(reason) =>
            mutateBackendTrip(tripId, () =>
              removeMember(tripId, initial.id, version, reason),
            )
          }
          onSuccess={() => router.dismissTo('/members')}
        />
      ) : null}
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

export function EditPaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { yatra, remote } = useYatra();
  const payment = remote && yatra.payments.find((entry) => entry.id === id);
  return (
    <EditAccess title="Edit contribution">
      {payment && payment.version !== undefined ? (
        <PaymentForm key={payment.id} record={payment} />
      ) : (
        <AppScreen title="Edit contribution" backTo="/contributions">
          <EmptyState title="Contribution unavailable" />
        </AppScreen>
      )}
    </EditAccess>
  );
}

function PaymentForm({ record }: { record?: Payment }) {
  const [initial] = useState(record);
  const { member } = useLocalSearchParams<{ member?: string }>();
  const { tripId, yatra, remote } = useYatra();
  const [memberId, setMemberId] = useState(
    initial?.memberId ??
      yatra.members.find((item) => item.id === member)?.id ??
      '',
  );
  const [amount, setAmount] = useState(
    initial ? String(initial.amount / 100) : '',
  );
  const [date, setDate] = useState(() =>
    initial ? localDate(initial.date) : new Date(),
  );
  const [mode, setMode] = useState<Payment['mode']>(initial?.mode ?? 'Cash');
  const [payer, setPayer] = useState<'self' | 'guardian'>(
    initial?.payerMemberId && initial.payerMemberId !== initial.memberId
      ? 'guardian'
      : 'self',
  );
  const [reference, setReference] = useState(initial?.reference ?? '');
  const { busy, error, run } = useSubmit();
  const totals = summarize(yatra);
  const selected = yatra.members.find((item) => item.id === memberId);
  const guardian = yatra.members.find(
    (item) => item.id === selected?.guardianId,
  );

  const version = initial?.version;
  const backTo = initial ? '/contributions' : '/members';

  async function save() {
    const paise = parseAmount(amount);
    if (!memberId) return 'Select a devotee.';
    if (paise === null)
      return 'Enter a payment greater than zero, using up to two decimal places.';
    if (!selected) return 'This devotee is no longer in the yatra.';
    const payerMemberId = payer === 'guardian' ? selected.guardianId : memberId;
    if (!payerMemberId) return 'This devotee does not have a linked guardian.';
    const payment = {
      id: initial?.id ?? randomUUID(),
      version,
      memberId,
      payerMemberId,
      amount: paise,
      date: dateValue(date),
      mode,
      reference: reference.trim(),
    };
    if (remote)
      return mutateBackendTrip(tripId, () => saveCollection(tripId, payment));
    return updateTrip(tripId, (trip) => {
      if (!trip.members.some((item) => item.id === memberId))
        return 'This devotee is no longer in the yatra.';
      if (!trip.members.some((item) => item.id === payerMemberId))
        return 'This devotee does not have a linked guardian.';
      return { ...trip, payments: [...trip.payments, payment] };
    });
  }

  return (
    <AppScreen
      title={initial ? 'Edit contribution' : 'Record payment'}
      backTo={backTo}
    >
      {yatra.members.length ? (
        <TripForm
          label={initial ? 'Save contribution' : 'Record payment'}
          busy={busy}
          error={error}
          onPress={() => run(save, () => router.dismissTo(backTo))}
        >
          <AppSelect
            label="Devotee"
            disabled={Boolean(initial)}
            value={memberId}
            onChange={(id) => {
              setMemberId(id);
              setPayer('self');
            }}
            required
            options={yatra.members.map((item) => ({
              value: item.id,
              label: `${item.name} · ${money(Math.max(0, item.due - (totals.paid.get(item.id) ?? 0)))} due`,
            }))}
          />
          {guardian ? (
            <AppSelect
              label="Paid by"
              value={payer}
              onChange={setPayer}
              options={[
                { label: 'Devotee / direct payment', value: 'self' },
                {
                  label: `Linked guardian · ${guardian.name}`,
                  value: 'guardian',
                },
              ]}
            />
          ) : null}
          <AmountField value={amount} onChangeText={setAmount} featured />
          <AppDatePicker label="Payment date" value={date} onChange={setDate} />
          <AppSelect
            label="Payment mode"
            options={selectOptions(
              initial?.mode === 'Card' ? expenseModes : paymentModes,
            )}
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
      {initial && version !== undefined ? (
        <ReasonAction
          label="Void contribution"
          task={(reason) =>
            mutateBackendTrip(tripId, () =>
              voidCollection(tripId, initial.id, version, reason),
            )
          }
          onSuccess={() => router.dismissTo(backTo)}
        />
      ) : null}
    </AppScreen>
  );
}
