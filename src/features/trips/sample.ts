import { createTrip, type ExpenseCategory, type Yatra } from './model';

export const sampleCode = 'VEL108';
export const sampleTripId = 'sample';
export const familyTripId = 'family-demo';
export const sampleMemberId = 'm0';
export const sampleOrganizerPhone = '9000000099';
export const sampleRosterPhones: Record<string, string> = {
  [sampleMemberId]: '9000000001',
  m1: '9000000002',
};

export function createSampleTrip(): Yatra {
  const yatra = createTrip({
    name: 'Arupadai Veedu Yatra 2027',
    start: '2027-01-15',
    end: '2027-01-19',
    place: 'Bengaluru',
    contribution: 250000,
    childContribution: 125000,
    vehicle: 'Tempo Traveller',
    driver: '',
  });
  const names = [
    'Saravanan',
    'Senthil',
    'Karthik',
    'Velmurugan',
    'Arun',
    'Kumar',
    'Muthu',
    'Prabhu',
    'Ravi',
    'Suresh',
    'Manikandan',
    'Ganesh',
    'Ramesh',
    'Vijay',
    'Bala',
    'Murali',
    'Gopi',
    'Dinesh',
    'Anand',
    'Shankar',
  ];
  yatra.members = names.map((name, index) => ({
    id: `m${index}`,
    name,
    due: 250000,
    phone: sampleRosterPhones[`m${index}`] ?? '',
  }));
  yatra.payments = yatra.members
    .filter((_, index) => index !== 3 && index !== 19)
    .map((member, index) => ({
      id: `p${index}`,
      memberId: member.id,
      amount: 250000,
      date: '2027-01-10',
      mode: 'UPI',
      reference: '',
    }));
  const expenses: [ExpenseCategory, number, string, string][] = [
    ['Vehicle rent', 15000, 'Bengaluru', 'Tempo Traveller'],
    ['Petrol / Diesel', 4000, 'Salem', 'Diesel filling'],
    ['Petrol / Diesel', 4000, 'Madurai', 'Fuel station'],
    ['Food', 4500, 'Hosur', 'Group meals'],
    ['Toll gate', 2000, 'Highway', 'Toll charges'],
    ['Parking', 750, 'Thiruchendur', 'Temple parking'],
    ['Others', 2500, 'Madurai', 'Miscellaneous'],
  ];
  yatra.expenses = expenses.map(([category, amount, place, title], index) => ({
    id: `e${index}`,
    category,
    amount: amount * 100,
    place,
    title,
    date: '2027-01-15',
    time: '09:15',
    mode: 'Cash',
    payerId: null,
    notes: '',
  }));
  yatra.visits = {
    thiruparankundram: {
      status: 'Completed',
      date: '2027-01-15',
      time: '15:30',
      notes: '',
    },
    thiruchendur: {
      status: 'Completed',
      date: '2027-01-16',
      time: '08:00',
      notes: '',
    },
  };
  yatra.stops = [
    {
      id: 's1',
      place: 'Bengaluru',
      type: 'Journey started',
      date: '2027-01-15',
      time: '04:30',
      notes: '',
    },
    {
      id: 's2',
      place: 'Hosur',
      type: 'Food stop',
      date: '2027-01-15',
      time: '06:00',
      notes: '',
    },
    {
      id: 's3',
      place: 'Salem',
      type: 'Fuel stop',
      date: '2027-01-15',
      time: '09:15',
      notes: '',
    },
  ];
  return yatra;
}

export function createFamilyTrip(): Yatra {
  const yatra = createTrip({
    name: 'Family Yatra – worked example',
    start: '2027-01-15',
    end: '2027-01-19',
    place: 'Bengaluru',
    contribution: 10000,
    childContribution: 5000,
    vehicle: 'Tempo Traveller',
    driver: '',
  });
  yatra.members = [
    { id: 'f1', name: 'Saravanan', due: 10000, phone: '9000000001' },
    { id: 'f2', name: 'Meena', due: 10000, phone: '' },
    {
      id: 'f3',
      name: 'Kavin',
      due: 5000,
      phone: '',
      type: 'CHILD',
      guardianId: 'f1',
    },
    { id: 'f4', name: 'Senthil', due: 10000, phone: '9000000002' },
  ];
  yatra.payments = yatra.members.map((member) => ({
    id: `p-${member.id}`,
    memberId: member.id,
    payerMemberId: member.guardianId ?? member.id,
    amount: member.due,
    date: '2027-01-10',
    mode: 'Cash',
    reference: '',
  }));
  yatra.expenses = [
    {
      id: 'fe1',
      category: 'Food',
      title: 'Shared meals',
      place: 'Hosur',
      amount: 28000,
      date: '2027-01-15',
      time: '09:00',
      mode: 'Cash',
      payerId: null,
      notes: '',
    },
  ];
  return yatra;
}
