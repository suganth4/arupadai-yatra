import { createTrip, type ExpenseCategory, type Yatra } from './model';

export const sampleCode = 'VEL108';
export const sampleMemberId = 'm0';

export function createSampleTrip(): Yatra {
  const yatra = createTrip({
    name: 'Arupadai Veedu Yatra 2027',
    start: '2027-01-15',
    end: '2027-01-19',
    place: 'Bengaluru',
    contribution: 250000,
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
    phone: '',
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
