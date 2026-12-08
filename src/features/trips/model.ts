export const expenseCategories = [
  'Vehicle rent',
  'Petrol / Diesel',
  'Parking',
  'Toll gate',
  'Food',
  'Tea & snacks',
  'Accommodation',
  'Darshan tickets',
  'Pooja items',
  'Donation',
  'Driver allowance',
  'Vehicle repair',
  'Medical',
  'Prasadam',
  'Others',
] as const;

export const vehicleCategories = new Set<ExpenseCategory>([
  'Vehicle rent',
  'Petrol / Diesel',
  'Parking',
  'Toll gate',
  'Driver allowance',
  'Vehicle repair',
]);

export const paymentModes = ['Cash', 'UPI', 'Bank transfer'] as const;
export const expenseModes = [...paymentModes, 'Card'] as const;
export const visitStatuses = [
  'Upcoming',
  'Arrived',
  'Completed',
  'Skipped',
] as const;
export const stopTypes = [
  'Journey started',
  'Food stop',
  'Fuel stop',
  'Toll gate',
  'Parking',
  'Rest stop',
  'Accommodation',
  'Other',
] as const;

export const temples = [
  {
    id: 'thiruparankundram',
    tamil: 'திருப்பரங்குன்றம்',
    name: 'Thiruparankundram',
    place: 'Madurai',
  },
  {
    id: 'thiruchendur',
    tamil: 'திருச்செந்தூர்',
    name: 'Thiruchendur',
    place: 'Thoothukudi',
  },
  { id: 'palani', tamil: 'பழனி', name: 'Palani', place: 'Dindigul' },
  {
    id: 'swamimalai',
    tamil: 'சுவாமிமலை',
    name: 'Swamimalai',
    place: 'Kumbakonam',
  },
  {
    id: 'thiruttani',
    tamil: 'திருத்தணி',
    name: 'Thiruttani',
    place: 'Tiruvallur',
  },
  {
    id: 'pazhamudircholai',
    tamil: 'பழமுதிர்ச்சோலை',
    name: 'Pazhamudircholai',
    place: 'Madurai',
  },
] as const;

export type TempleId = (typeof temples)[number]['id'];
export type Temple = (typeof temples)[number];
export type ExpenseCategory = string;
export type PaymentMode = (typeof paymentModes)[number];
export type ExpenseMode = (typeof expenseModes)[number];
export type VisitStatus = (typeof visitStatuses)[number];
export type StopType = (typeof stopTypes)[number];

// Money is stored as integer paise throughout the ledger.
export interface TripDetails {
  name: string;
  place: string;
  start: string;
  end: string;
  contribution: number;
  childContribution?: number;
  vehicle: string;
  driver: string;
}

export interface Member {
  id: string;
  version?: number;
  role?: 'ADMIN' | 'MEMBER';
  name: string;
  phone: string;
  due: number;
  type?: 'ADULT' | 'CHILD';
  guardianId?: string;
  accountId?: string;
  claim?: { code: string; expiresAt: number };
}
export interface Payment {
  id: string;
  version?: number;
  memberId: string;
  payerMemberId?: string;
  amount: number;
  date: string;
  mode: ExpenseMode;
  reference: string;
}
export interface Receipt {
  name: string;
  uri: string;
}
export interface Expense {
  id: string;
  version?: number;
  category: ExpenseCategory;
  amount: number;
  place: string;
  title: string;
  date: string;
  time: string;
  mode: ExpenseMode;
  payerId: string | null;
  notes: string;
  receipt?: Receipt;
}
export interface Visit {
  status: VisitStatus;
  date: string;
  time: string;
  notes: string;
}
export interface Stop {
  id: string;
  version?: number;
  place: string;
  type: StopType;
  date: string;
  time: string;
  notes: string;
}
export interface SettlementRow {
  memberId: string;
  weight: number;
  paid: number;
  credit: number;
  share: number;
  balance: number;
}
export interface SettlementPayment {
  id: string;
  memberId: string;
  counterpartyId: string;
  direction: 'refund' | 'due';
  amount: number;
  date: string;
  mode: ExpenseMode;
  reference: string;
  voided?: boolean;
}
export interface Yatra {
  trip: TripDetails & {
    closed: boolean;
    ownerId?: string;
    code?: string;
    inviteUrl?: string;
    version?: number;
  };
  members: Member[];
  payments: Payment[];
  expenses: Expense[];
  visits: Partial<Record<TempleId, Visit>>;
  stops: Stop[];
  settlement?: { rows: SettlementRow[]; payments: SettlementPayment[] };
  remote?: {
    categories: { id: string; name: string; isVehicleExpense: boolean }[];
    summary: {
      devotees: number;
      collected: number;
      expenses: number;
      expected: number;
      pending: number;
      balance: number;
      visited: number;
    };
    preview?: { rows: SettlementRow[]; revision: string };
    settlementTotals?: {
      refundsPending: number;
      refundsReturned: number;
      duesPending: number;
    };
    categoryTotals?: { category: string; amount: number }[];
  };
}

export function childContribution(trip: TripDetails) {
  return trip.childContribution ?? Math.round(trip.contribution / 2);
}

export function familyMembers(yatra: Yatra, member: Member | undefined) {
  if (!member) return [];
  return [
    member,
    ...yatra.members.filter((item) => item.guardianId === member.id),
  ];
}

export function devoteeLabel(member: Member, members: Member[]) {
  if (member.type !== 'CHILD') return 'Adult';
  const guardian = members.find((item) => item.id === member.guardianId);
  return `Child · Guardian: ${guardian?.name ?? 'Not linked'}`;
}

export function createTrip(details: TripDetails): Yatra {
  return {
    trip: { ...details, closed: false },
    members: [],
    payments: [],
    expenses: [],
    visits: {},
    stops: [],
  };
}
