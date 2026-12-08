import {
  childContribution,
  temples,
  type Expense,
  type Member,
  type Payment,
  type SettlementPayment,
  type Stop,
  type StopType,
  type TempleId,
  type TripDetails,
  type Visit,
  type VisitStatus,
  type Yatra,
} from '@/features/trips/model';
import { dateValue, localDate, mobileNumber, timeValue } from '@/lib/format';
import { allPages, api, ApiError, write } from './client';
import type * as Dto from './types';

const methods = {
  Cash: 'CASH',
  UPI: 'UPI',
  'Bank transfer': 'BANK_TRANSFER',
  Card: 'CARD',
} as const;
const methodNames = {
  CASH: 'Cash',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank transfer',
  CARD: 'Card',
} as const;
const visits: Record<Dto.Visit['status'], VisitStatus> = {
  UPCOMING: 'Upcoming',
  ARRIVED: 'Arrived',
  COMPLETED: 'Completed',
  SKIPPED: 'Skipped',
};
const stops: Record<Dto.Stop['stopType'], StopType> = {
  JOURNEY_STARTED: 'Journey started',
  FOOD_STOP: 'Food stop',
  FUEL_STOP: 'Fuel stop',
  TOLL_GATE: 'Toll gate',
  PARKING: 'Parking',
  REST_STOP: 'Rest stop',
  ACCOMMODATION: 'Accommodation',
  OTHER: 'Other',
};

export function fromPaise(value: string) {
  const paise = Number(value);
  if (!Number.isSafeInteger(paise))
    throw new Error(
      'This yatra contains an amount outside the range supported by the app.',
    );
  return paise;
}

function dateTime(value: string) {
  const date = new Date(value);
  return { date: dateValue(date), time: timeValue(date) };
}

function asTimestamp(date: string, time?: string) {
  return localDate(date, time).toISOString();
}

function paymentMode(method: Dto.Method) {
  return methodNames[method];
}

function templeCode(temple: Dto.Temple) {
  return temples.find(({ id }) => id === temple.code.toLowerCase())?.id;
}

function settlementRow(line: Dto.SettlementLine) {
  return {
    memberId: line.memberId,
    weight: line.expenseWeight,
    paid: fromPaise(line.contributionPaise),
    credit: fromPaise(line.personalExpensePaise),
    share: fromPaise(line.sharePaise),
    balance: fromPaise(line.netPaise),
  };
}

export type RemoteTrip = {
  yatra: Yatra;
  membership: Dto.Membership;
  visitRecords: Partial<Record<TempleId, Dto.Visit>>;
  settlementIds: Record<string, string>;
};

async function getPreview(path: string, summary: Dto.Summary) {
  if (!summary.adultCount && !summary.childCount) return undefined;
  const preview = await api<Dto.SettlementPreview>(
    `${path}/settlement/preview`,
  );
  return {
    rows: preview.lines.map(settlementRow),
    revision: preview.financeRevision,
  };
}

export async function fetchTrip(
  membership: Dto.Membership,
): Promise<RemoteTrip> {
  const path = `/trips/${membership.trip.id}`;
  const admin = membership.membership.role === 'ADMIN';
  const [
    trip,
    ledger,
    roster,
    payments,
    expenses,
    categories,
    templeList,
    visitList,
    stopList,
  ] = await Promise.all([
    api<Dto.Trip>(path),
    admin
      ? api<Dto.Report>(`${path}/reports`)
      : api<Dto.Summary>(`${path}/summary`).then((summary) => ({
          summary,
          categoryTotals: undefined,
        })),
    admin
      ? allPages<Dto.MemberBalance>(`${path}/members`)
      : api<Dto.MemberBalance[]>(`${path}/my-family`),
    allPages<Dto.Collection>(`${path}/collections`),
    allPages<Dto.Expense>(`${path}/expenses`),
    api<Dto.Category[]>('/expense-categories'),
    api<Dto.Temple[]>('/temples', { auth: false }),
    api<Dto.Visit[]>(`${path}/visits`),
    allPages<Dto.Stop>(`${path}/stops`),
  ]);

  const [invitation, final, preview] = await Promise.all([
    admin && trip.status === 'ACTIVE'
      ? api<Dto.Invitation>(`${path}/invitation`).catch((error: unknown) => {
          if (error instanceof ApiError && error.status === 404)
            return undefined;
          throw error;
        })
      : undefined,
    trip.status !== 'ACTIVE'
      ? api<Dto.FinalSettlement>(`${path}/settlement`)
      : undefined,
    admin && trip.status === 'ACTIVE'
      ? getPreview(path, ledger.summary)
      : undefined,
  ]);
  const templeIds = new Map(
    templeList.map((temple) => [temple.id, templeCode(temple)]),
  );
  const visitRecords: RemoteTrip['visitRecords'] = {};
  const tripVisits: Yatra['visits'] = {};
  for (const visit of visitList) {
    const id = templeIds.get(visit.templeId);
    if (!id) continue;
    visitRecords[id] = visit;
    tripVisits[id] = {
      status: visits[visit.status],
      ...(visit.visitAt ? dateTime(visit.visitAt) : { date: '', time: '' }),
      notes: visit.notes ?? '',
    };
  }

  const summary = ledger.summary;
  const categoryNames = new Map(categories.map(({ id, name }) => [id, name]));
  const settlementIds = Object.fromEntries(
    (final?.items ?? []).map(({ line, id }) => [line.memberId, id]),
  );
  const settlement = final && {
    rows: final.items.map(({ line }) => settlementRow(line)),
    payments: final.items.flatMap(({ line, transactions }) =>
      transactions.map((payment): SettlementPayment => ({
        id: payment.id,
        memberId: line.memberId,
        counterpartyId: payment.counterpartyMemberId ?? line.memberId,
        direction: payment.direction === 'REFUND_PAID' ? 'refund' : 'due',
        amount: fromPaise(payment.amountPaise),
        date: dateTime(payment.paidAt).date,
        mode: paymentMode(payment.method),
        reference: payment.reference ?? '',
        voided: Boolean(payment.voidedAt),
      })),
    ),
  };
  return {
    membership: { ...membership, trip },
    visitRecords,
    settlementIds,
    yatra: {
      trip: {
        name: trip.name,
        place: trip.startPlace,
        start: trip.startDate,
        end: trip.endDate,
        contribution: fromPaise(trip.defaultTargetPaise),
        childContribution: fromPaise(trip.childDefaultTargetPaise),
        vehicle: trip.vehicle ?? '',
        driver: trip.driverDetails ?? '',
        closed: trip.status === 'CLOSED',
        code: invitation?.tripCode,
        inviteUrl: invitation?.inviteUrl,
        version: trip.version,
      },
      members: roster
        .filter(
          ({ member }) => member.status === 'ACTIVE' && member.isParticipant,
        )
        .map(({ member, contactPhone }) => ({
          id: member.id,
          version: member.version,
          role: member.role,
          name: member.name,
          phone: mobileNumber(contactPhone ?? ''),
          type: member.participantType,
          due: fromPaise(member.targetPaise),
          guardianId: member.guardianMemberId ?? undefined,
          accountId: member.userId ?? undefined,
        })),
      payments: payments
        .filter((payment) => !payment.voidedAt)
        .map((payment) => ({
          id: payment.id,
          version: payment.version,
          memberId: payment.memberId,
          payerMemberId: payment.paidByMemberId ?? undefined,
          amount: fromPaise(payment.amountPaise),
          date: payment.paidOn,
          mode: paymentMode(payment.method),
          reference: payment.reference ?? '',
        })),
      expenses: expenses
        .filter((expense) => !expense.voidedAt)
        .map((expense) => ({
          id: expense.id,
          version: expense.version,
          category: categoryNames.get(expense.categoryId) ?? 'Others',
          amount: fromPaise(expense.amountPaise),
          place: expense.place,
          title: expense.title,
          ...dateTime(expense.expenseAt),
          mode: paymentMode(expense.method),
          payerId: expense.payerMemberId,
          notes: expense.notes ?? '',
        })),
      visits: tripVisits,
      stops: stopList.map((stop) => ({
        id: stop.id,
        version: stop.version,
        place: stop.place,
        type: stops[stop.stopType],
        ...dateTime(stop.stoppedAt),
        notes: stop.notes ?? '',
      })),
      settlement,
      remote: {
        categories,
        preview,
        summary: {
          devotees: summary.adultCount + summary.childCount,
          collected: fromPaise(summary.collectedPaise),
          expenses: fromPaise(summary.expensePaise),
          expected: fromPaise(summary.targetPaise),
          pending: fromPaise(summary.pendingContributionPaise),
          balance: fromPaise(summary.cashPaise),
          visited: summary.completedTemples,
        },
        settlementTotals: summary.settlement && {
          refundsPending: fromPaise(summary.settlement.refundPendingPaise),
          refundsReturned: fromPaise(summary.settlement.refundPaidPaise),
          duesPending: fromPaise(summary.settlement.duePendingPaise),
        },
        categoryTotals: ledger.categoryTotals?.map(
          ({ categoryId, amountPaise }) => ({
            category: categoryNames.get(categoryId) ?? 'Others',
            amount: fromPaise(amountPaise),
          }),
        ),
      },
    },
  };
}

function settings(details: TripDetails) {
  return {
    name: details.name,
    startPlace: details.place,
    startDate: details.start,
    endDate: details.end,
    defaultTargetPaise: String(details.contribution),
    childDefaultTargetPaise: String(childContribution(details)),
    vehicle: details.vehicle || null,
    driverDetails: details.driver || null,
  };
}

export function createTrip(
  details: TripDetails,
  organizerParticipates: boolean,
) {
  return write<Dto.Membership>('/trips', 'POST', {
    ...settings(details),
    organizerParticipates,
  });
}

export function editTrip(
  tripId: string,
  details: TripDetails,
  expectedVersion: number,
) {
  return write(`/trips/${tripId}`, 'PATCH', {
    ...settings(details),
    expectedVersion,
  });
}

export function saveMember(tripId: string, member: Member) {
  const path = `/trips/${tripId}/members`;
  const body = {
    name: member.name,
    participantType: member.type ?? 'ADULT',
    contactPhone: member.phone || null,
    guardianMemberId: member.guardianId ?? null,
    targetPaise: String(member.due),
  };
  return member.version === undefined
    ? write(path, 'POST', body)
    : write(`${path}/${member.id}`, 'PATCH', {
        ...body,
        expectedVersion: member.version,
      });
}

export function removeMember(
  tripId: string,
  memberId: string,
  version: number,
  reason: string,
) {
  return write(`/trips/${tripId}/members/${memberId}/remove`, 'POST', {
    expectedVersion: version,
    reason,
  });
}

export function saveCollection(tripId: string, payment: Payment) {
  const path = `/trips/${tripId}/collections`;
  const body = {
    paidByMemberId: payment.payerMemberId ?? null,
    amountPaise: String(payment.amount),
    paidOn: payment.date,
    method: methods[payment.mode],
    reference: payment.reference,
  };
  return payment.version === undefined
    ? write(path, 'POST', { ...body, memberId: payment.memberId })
    : write(`${path}/${payment.id}`, 'PATCH', {
        ...body,
        expectedVersion: payment.version,
      });
}

export function voidCollection(
  tripId: string,
  id: string,
  version: number,
  reason: string,
) {
  return write(`/trips/${tripId}/collections/${id}/void`, 'POST', {
    expectedVersion: version,
    reason,
  });
}

export function saveExpense(
  tripId: string,
  expense: Expense,
  categoryId: string,
  previous?: { id: string; version: number },
) {
  const path = `/trips/${tripId}/expenses`;
  const body = {
    categoryId,
    title: expense.title,
    place: expense.place,
    amountPaise: String(expense.amount),
    expenseAt: asTimestamp(expense.date, expense.time),
    fundingSource: expense.payerId ? 'MEMBER_FUNDS' : 'GROUP_FUNDS',
    payerMemberId: expense.payerId,
    method: methods[expense.mode],
    notes: expense.notes,
  };
  return previous
    ? write<Dto.Expense>(`${path}/${previous.id}`, 'PATCH', {
        ...body,
        expectedVersion: previous.version,
      })
    : write<Dto.Expense>(path, 'POST', body);
}

export function updateVisit(tripId: string, current: Dto.Visit, visit: Visit) {
  return write(`/trips/${tripId}/visits/${current.id}`, 'PATCH', {
    status: visit.status.toUpperCase(),
    visitAt: asTimestamp(visit.date, visit.time),
    notes: visit.notes,
    expectedVersion: current.version,
  });
}

export function saveStop(tripId: string, stop: Stop) {
  const path = `/trips/${tripId}/stops`;
  const body = {
    place: stop.place,
    stopType: Object.keys(stops).find(
      (key) => stops[key as Dto.Stop['stopType']] === stop.type,
    ),
    stoppedAt: asTimestamp(stop.date, stop.time),
    notes: stop.notes,
  };
  return stop.version === undefined
    ? write(path, 'POST', body)
    : write(`${path}/${stop.id}`, 'PATCH', {
        ...body,
        expectedVersion: stop.version,
      });
}

export function recordMovement(
  tripId: string,
  settlementId: string,
  payment: Omit<SettlementPayment, 'id'>,
) {
  return write(
    `/trips/${tripId}/settlement/${settlementId}/transactions`,
    'POST',
    {
      counterpartyMemberId: payment.counterpartyId,
      direction:
        payment.direction === 'refund' ? 'REFUND_PAID' : 'DUE_RECEIVED',
      amountPaise: String(payment.amount),
      paidAt: asTimestamp(payment.date),
      method: methods[payment.mode],
      reference: payment.reference,
    },
  );
}
