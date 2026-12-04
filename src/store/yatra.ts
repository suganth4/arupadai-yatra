import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import {
  createTrip,
  type TripDetails,
  type Yatra,
} from '@/features/trips/model';
import {
  createSampleTrip,
  sampleCode,
  sampleMemberId,
} from '@/features/trips/sample';
import { mobileNumber } from '@/lib/format';

export type Role = 'admin' | 'member';
type Session =
  | { kind: 'local'; role: 'admin'; mode: 'sign-in' }
  | { kind: 'sample'; role: 'member'; mode: 'sign-in' }
  | { kind: 'sample'; role: Role; mode: 'preview' };

type Workspace = {
  session: Session | null;
  sample: Yatra;
  local: Yatra | null;
};

type PreviousWorkspace = Omit<Workspace, 'session'> & {
  active: Session['kind'] | null;
  role: Role;
};

type SignIn = { role: Role; step: 'mobile' | 'otp' | 'verified' };

const storageKey = 'arupadai-yatra:workspace:v1';
const readOnly = 'This yatra is read-only.';
const localSession: Session = { kind: 'local', role: 'admin', mode: 'sign-in' };
export const demoOtp = '123456';

function initialWorkspace(): Workspace {
  return { session: null, sample: createSampleTrip(), local: null };
}

function readWorkspace(raw: string | null): Workspace {
  if (!raw) return initialWorkspace();
  const saved: Workspace | PreviousWorkspace = JSON.parse(raw);
  if ('session' in saved) return saved;

  const { active, role, local, sample } = saved;
  const session: Session | null =
    active === 'local'
      ? localSession
      : active === 'sample'
        ? { kind: 'sample', role, mode: 'preview' }
        : null;
  return { session, sample, local };
}

const useWorkspace = create<{
  data: Workspace;
  status: 'loading' | 'ready' | 'error';
  signIn: SignIn | null;
}>(() => ({
  data: initialWorkspace(),
  status: 'loading',
  signIn: null,
}));

export async function loadWorkspace() {
  useWorkspace.setState({ status: 'loading' });
  try {
    const data = readWorkspace(await AsyncStorage.getItem(storageKey));
    if (!data.sample || (data.session?.kind === 'local' && !data.local))
      throw new Error('Invalid workspace');
    useWorkspace.setState({ data, status: 'ready' });
  } catch {
    useWorkspace.setState({ status: 'error' });
  }
}

let writes = Promise.resolve();
function updateWorkspace(
  change: (data: Workspace) => Workspace | string,
  finishSignIn = false,
) {
  const result = writes.then(async () => {
    try {
      const { data, signIn } = useWorkspace.getState();
      const next = change(data);
      if (typeof next === 'string') return next;
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      useWorkspace.setState((state) => ({
        data: next,
        signIn: finishSignIn && state.signIn === signIn ? null : state.signIn,
      }));
      return null;
    } catch {
      return 'Could not save to this device. Free up storage or try again.';
    }
  });
  writes = result.then(() => undefined);
  return result;
}

export function beginSignIn(role: Role) {
  useWorkspace.setState({ signIn: { role, step: 'mobile' } });
}

export function confirmMobileNumber(value: string) {
  const { signIn } = useWorkspace.getState();
  if (!signIn) return 'Choose how you want to continue.';
  if (!/^\d{10}$/.test(mobileNumber(value)))
    return 'Enter a 10-digit mobile number.';
  useWorkspace.setState({ signIn: { ...signIn, step: 'otp' } });
  return null;
}

export function verifyDemoOtp(value: string) {
  const { signIn } = useWorkspace.getState();
  if (!signIn || signIn.step === 'mobile')
    return 'Enter your mobile number first.';
  if (value.trim() !== demoOtp) return `Enter the demo code ${demoOtp}.`;
  useWorkspace.setState({ signIn: { ...signIn, step: 'verified' } });
  return null;
}

function finishVerifiedSignIn(
  role: Role,
  change: (data: Workspace) => Workspace | string,
) {
  const attempt = useWorkspace.getState().signIn;
  return updateWorkspace((data) => {
    if (
      attempt?.role !== role ||
      attempt.step !== 'verified' ||
      attempt !== useWorkspace.getState().signIn
    )
      return 'Verify your demo sign-in to continue.';
    return change(data);
  }, true);
}

export function joinSampleTrip(code: string) {
  return finishVerifiedSignIn('member', (data) =>
    code.trim().toUpperCase() === sampleCode
      ? {
          ...data,
          session: { kind: 'sample', role: 'member', mode: 'sign-in' },
        }
      : `Enter the sample invitation code ${sampleCode}.`,
  );
}

export function openLocalTrip() {
  return finishVerifiedSignIn('admin', (data) =>
    data.local
      ? { ...data, session: localSession }
      : 'Set up a local yatra first.',
  );
}

export function startLocalTrip(details: TripDetails) {
  return finishVerifiedSignIn('admin', (data) => {
    if (data.local) return 'A local yatra is already saved on this device.';
    return { ...data, local: createTrip(details), session: localSession };
  });
}

export function openSamplePreview() {
  return updateWorkspace(
    (data) => ({
      ...data,
      session: { kind: 'sample', role: 'admin', mode: 'preview' },
    }),
    true,
  );
}

export function switchPreviewRole() {
  return updateWorkspace(
    (data) =>
      data.session?.mode === 'preview'
        ? {
            ...data,
            session: {
              ...data.session,
              role: data.session.role === 'admin' ? 'member' : 'admin',
            },
          }
        : 'Role switching is available in the sample preview.',
    true,
  );
}

export function resetSampleTrip() {
  return updateWorkspace((data) =>
    data.session?.mode === 'preview' && data.session.role === 'admin'
      ? { ...data, sample: createSampleTrip() }
      : readOnly,
  );
}

export function signOut() {
  return updateWorkspace((data) => ({ ...data, session: null }), true);
}

export function updateTrip(
  kind: Session['kind'],
  change: (trip: Yatra) => Yatra | string,
) {
  return updateWorkspace((data) => {
    if (data.session?.kind !== kind || data.session.role !== 'admin')
      return readOnly;
    const trip = data[kind];
    if (!trip || trip.trip.closed) return readOnly;
    const next = change(trip);
    return typeof next === 'string' ? next : { ...data, [kind]: next };
  });
}

export function useWorkspaceStatus() {
  return useWorkspace((state) => state.status);
}

export function useSignIn() {
  return useWorkspace((state) => state.signIn);
}

export function useSession() {
  return useWorkspace((state) => state.data.session);
}

export function useHasLocalTrip() {
  return useWorkspace((state) => state.data.local !== null);
}

export function useActiveYatra() {
  const { session, local, sample } = useWorkspace((state) => state.data);
  const yatra = session?.kind === 'local' ? local : sample;
  if (!session || !yatra) return null;

  const admin = session.role === 'admin';
  return {
    yatra,
    kind: session.kind,
    preview: session.mode === 'preview',
    admin,
    canEdit: admin && !yatra.trip.closed,
    member: admin
      ? undefined
      : yatra.members.find((m) => m.id === sampleMemberId),
  };
}

export function useYatra() {
  const active = useActiveYatra();
  if (!active) throw new Error('A yatra must be open to view this screen.');
  return active;
}
