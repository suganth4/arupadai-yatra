type Paise = string;

export type Method = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CARD';
export type Trip = {
  id: string;
  name: string;
  startPlace: string;
  startDate: string;
  endDate: string;
  defaultTargetPaise: Paise;
  childDefaultTargetPaise: Paise;
  vehicle: string | null;
  driverDetails: string | null;
  status: 'ACTIVE' | 'LOCKED' | 'CLOSED';
  version: number;
  financeRevision: Paise;
};
export type Member = {
  id: string;
  version: number;
  userId: string | null;
  name: string;
  role: 'ADMIN' | 'MEMBER';
  participantType: 'ADULT' | 'CHILD';
  guardianMemberId: string | null;
  targetPaise: Paise;
  isParticipant: boolean;
  status: 'ACTIVE' | 'REMOVED';
};
export type MemberBalance = {
  member: Member;
  paidPaise: Paise;
  contactPhone?: string | null;
};
export type Membership = { trip: Trip; membership: Member };
export type Invitation = { tripCode: string; inviteUrl: string };
export type JoinResult = {
  tripId: string;
  outcome: 'CHOICE_REQUIRED' | 'LINKED' | 'JOINED' | 'ALREADY_MEMBER';
  membership?: Member;
};
export type Collection = {
  id: string;
  version: number;
  memberId: string;
  paidByMemberId: string | null;
  amountPaise: Paise;
  paidOn: string;
  method: Method;
  reference: string | null;
  voidedAt: string | null;
};
export type Category = { id: string; name: string; isVehicleExpense: boolean };
export type Expense = {
  id: string;
  categoryId: string;
  title: string;
  place: string;
  amountPaise: Paise;
  expenseAt: string;
  payerMemberId: string | null;
  method: Method;
  notes: string | null;
  version: number;
  voidedAt: string | null;
};
export type Temple = { id: string; code: string };
export type Visit = {
  id: string;
  templeId: string;
  status: 'UPCOMING' | 'ARRIVED' | 'COMPLETED' | 'SKIPPED';
  visitAt: string | null;
  notes: string | null;
  version: number;
};
export type Stop = {
  id: string;
  version: number;
  place: string;
  stopType:
    | 'JOURNEY_STARTED'
    | 'FOOD_STOP'
    | 'FUEL_STOP'
    | 'TOLL_GATE'
    | 'PARKING'
    | 'REST_STOP'
    | 'ACCOMMODATION'
    | 'OTHER';
  stoppedAt: string;
  notes: string | null;
};
export type AuditEvent = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  actorUserId: string | null;
  createdAt: string;
};
export type SettlementLine = {
  memberId: string;
  expenseWeight: number;
  contributionPaise: Paise;
  personalExpensePaise: Paise;
  sharePaise: Paise;
  netPaise: Paise;
};
type Movement = {
  id: string;
  counterpartyMemberId: string | null;
  direction: 'REFUND_PAID' | 'DUE_RECEIVED';
  amountPaise: Paise;
  paidAt: string;
  method: Method;
  reference: string | null;
  voidedAt: string | null;
};
export type FinalSettlement = {
  items: { id: string; line: SettlementLine; transactions: Movement[] }[];
};
export type SettlementPreview = {
  lines: SettlementLine[];
  financeRevision: Paise;
};
export type Summary = {
  adultCount: number;
  childCount: number;
  collectedPaise: Paise;
  targetPaise: Paise;
  pendingContributionPaise: Paise;
  expensePaise: Paise;
  cashPaise: Paise;
  completedTemples: number;
  settlement?: {
    refundPaidPaise: Paise;
    refundPendingPaise: Paise;
    duePendingPaise: Paise;
  };
  myFamily: MemberBalance[];
};
export type Report = {
  summary: Summary;
  categoryTotals: { categoryId: string; amountPaise: Paise }[];
};
export type Receipt = {
  id: string;
  originalName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
};
