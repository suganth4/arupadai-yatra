import AsyncStorage from '@react-native-async-storage/async-storage';
import { getRandomBytes, randomUUID } from 'expo-crypto';
import { create } from 'zustand';
import {
  createTrip,
  type Member,
  type TripDetails,
  type Yatra,
} from '@/features/trips/model';
import {
  createFamilyTrip,
  createSampleTrip,
  familyTripId,
  sampleCode,
  sampleMemberId,
  sampleOrganizerPhone,
  sampleRosterPhones,
  sampleTripId,
} from '@/features/trips/sample';
import { mobileNumber } from '@/lib/format';
import {
  api,
  ApiError,
  apiMessage,
  hasBackend,
  isDemoMode,
  isStaleTripError,
  write,
  type ApiUser,
  type Tokens,
} from '@/lib/api/client';
import {
  createTrip as createBackendTrip,
  type RemoteTrip,
} from '@/lib/api/trips';
import type { JoinResult, Member as ApiMember } from '@/lib/api/types';
import {
  acceptSession,
  backendTask,
  loadBackend,
  logoutBackend,
  openBackendTrip,
  refreshTrips,
  reloadAfterWrite,
  useBackend,
} from './backend';

export type Role = 'admin' | 'member';
type Session = {
  tripId: string;
  role: Role;
  mode: 'sign-in' | 'preview' | 'legacy' | 'backend';
  memberId?: string;
};

type Account = { id: string; name: string; phone: string };
type Workspace = {
  session: Session | null;
  accountId: string | null;
  accounts: Account[];
  trips: Record<string, Yatra>;
};

type LegacySession = {
  kind: 'sample' | 'local';
  role: Role;
  mode: 'sign-in' | 'preview';
};
type LegacyWorkspace = { sample: Yatra; local: Yatra | null } & (
  | { session: LegacySession | null }
  | { active: LegacySession['kind'] | null; role: Role }
);
type SignIn =
  | { mobile: string; step: 'otp'; challengeId?: string; resendAt?: number }
  | { mobile: string; step: 'verified'; registrationToken?: string };

const storageKey = 'arupadai-yatra:workspace:v1';
const legacyTripId = 'local';
const organizerId = 'demo-admin';
const readOnly = 'This yatra is read-only.';
export const demoOtp = '123456';
export const needsJoinChoice = 'Choose how to join this yatra.';
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCode() {
  return Array.from(
    getRandomBytes(10),
    (byte) => alphabet[byte % alphabet.length],
  ).join('');
}

function invitationCode(trips: Record<string, Yatra>) {
  const used = new Set(Object.values(trips).map(({ trip }) => trip.code));
  let code = 'VEL' + randomCode();
  while (used.has(code)) code = 'VEL' + randomCode();
  return code;
}

function sampleYatra(saved = createSampleTrip()) {
  return {
    ...saved,
    trip: { ...saved.trip, code: sampleCode, ownerId: organizerId },
  };
}

function initialWorkspace(): Workspace {
  return {
    session: null,
    accountId: null,
    accounts: [
      { id: organizerId, phone: sampleOrganizerPhone, name: 'Organizer' },
    ],
    trips: {
      [sampleTripId]: sampleYatra(),
      [familyTripId]: createFamilyTrip(),
    },
  };
}

function readWorkspace(raw: string | null): Workspace {
  if (!raw) return initialWorkspace();
  const saved: Workspace | LegacyWorkspace = JSON.parse(raw);
  if ('trips' in saved) return saved;

  const previous =
    'session' in saved
      ? saved.session
      : saved.active && {
          kind: saved.active,
          role: saved.role,
          mode: 'preview' as const,
        };
  const workspace = initialWorkspace();
  const sample = sampleYatra(saved.sample);
  const usedPhones = new Set(
    sample.members.map((member) => mobileNumber(member.phone)),
  );
  workspace.trips[sampleTripId] = {
    ...sample,
    members: sample.members.map((member) => {
      const phone = sampleRosterPhones[member.id];
      return !member.phone && phone && !usedPhones.has(phone)
        ? { ...member, phone }
        : member;
    }),
  };
  if (saved.local) workspace.trips[legacyTripId] = saved.local;
  if (previous) {
    workspace.session = {
      tripId: previous.kind,
      role: previous.role,
      mode:
        previous.kind === 'sample' && previous.mode === 'preview'
          ? 'preview'
          : 'legacy',
      memberId: previous.role === 'member' ? sampleMemberId : undefined,
    };
  }
  return workspace;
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
    if (
      !data.trips[sampleTripId] ||
      (data.session && !data.trips[data.session.tripId])
    )
      throw new Error('Invalid workspace');
    if (!isDemoMode && data.session?.mode !== 'preview') data.session = null;
    if (hasBackend) await loadBackend();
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

export async function confirmMobileNumber(value: string) {
  const mobile = mobileNumber(value);
  if (!/^\d{10}$/.test(mobile)) return 'Enter a 10-digit mobile number.';
  if (!isDemoMode) {
    try {
      const { challengeId, resendAfter } = await api<{
        challengeId: string;
        resendAfter: number;
      }>('/auth/otp/request', {
        method: 'POST',
        auth: false,
        body: { mobileNumber: `+91${mobile}` },
      });
      useWorkspace.setState({
        signIn: {
          mobile,
          step: 'otp',
          challengeId,
          resendAt: Date.now() + resendAfter * 1000,
        },
      });
      return null;
    } catch (error) {
      return apiMessage(error);
    }
  }
  useWorkspace.setState({ signIn: { mobile, step: 'otp' } });
  return null;
}

export async function verifyOtp(value: string) {
  const { data, signIn } = useWorkspace.getState();
  if (signIn?.step !== 'otp') return 'Enter your mobile number first.';
  if (!isDemoMode) {
    if (!signIn.challengeId) return 'Request a verification code first.';
    if (!/^\d{6}$/.test(value.trim())) return 'Enter the six-digit code.';
    try {
      const result = await api<
        | { profileRequired: true; registrationToken: string }
        | { profileRequired: false; session: Tokens }
      >('/auth/otp/verify', {
        method: 'POST',
        auth: false,
        body: { challengeId: signIn.challengeId, otp: value.trim() },
      });
      if (result.profileRequired) {
        useWorkspace.setState({
          signIn: {
            mobile: signIn.mobile,
            step: 'verified',
            registrationToken: result.registrationToken,
          },
        });
      } else {
        await finishBackendSignIn(result.session);
      }
      return null;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401)
        return 'This code is incorrect or expired. Request a new OTP and try again.';
      return apiMessage(error);
    }
  }
  if (value.trim() !== demoOtp) return `Enter the demo code ${demoOtp}.`;

  const account = data.accounts.find((item) => item.phone === signIn.mobile);
  if (account) {
    return updateWorkspace(
      (current) =>
        useWorkspace.getState().signIn === signIn
          ? { ...current, accountId: account.id, session: null }
          : 'Verify your mobile number to continue.',
      true,
    );
  }
  useWorkspace.setState({ signIn: { ...signIn, step: 'verified' } });
  return null;
}

export async function saveProfile(value: string) {
  const name = value.trim();
  const attempt = useWorkspace.getState().signIn;
  if (!isDemoMode) {
    if (attempt?.step !== 'verified' || !attempt.registrationToken)
      return 'Verify your mobile number to continue.';
    if (!name) return 'Enter your full name.';
    try {
      const tokens = await api<Tokens>('/auth/complete-profile', {
        method: 'POST',
        auth: false,
        body: {
          registrationToken: attempt.registrationToken,
          displayName: name,
        },
      });
      await finishBackendSignIn(tokens);
      return null;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 409))
        return 'Verify your mobile number again to continue.';
      return apiMessage(error);
    }
  }
  return updateWorkspace((data) => {
    if (
      attempt?.step !== 'verified' ||
      attempt !== useWorkspace.getState().signIn
    )
      return 'Verify your mobile number to continue.';
    if (!name) return 'Enter your full name.';
    const existing = data.accounts.find(
      (account) => account.phone === attempt.mobile,
    );
    if (existing) return { ...data, accountId: existing.id, session: null };
    const account = { id: randomUUID(), name, phone: attempt.mobile };
    return {
      ...data,
      accountId: account.id,
      session: null,
      accounts: [...data.accounts, account],
    };
  }, true);
}

async function finishBackendSignIn(tokens: Tokens) {
  await acceptSession(tokens);
  await leaveLocalTrip();
  useWorkspace.setState({ signIn: null });
}

function leaveLocalTrip() {
  return updateWorkspace((data) =>
    data.session ? { ...data, session: null } : data,
  );
}

export function reloadAccountTrips() {
  return backendTask(async () => {
    await refreshTrips();
    return null;
  });
}

function accountOf(data: Workspace) {
  return data.accounts.find((account) => account.id === data.accountId);
}

function openForAccount(
  data: Workspace,
  tripId: string,
  account: Account,
): Workspace | string {
  const yatra = data.trips[tripId];
  if (!yatra) return 'This yatra is no longer on this device.';
  const organizer = yatra.trip.ownerId === account.id;
  const member = yatra.members.find((item) => item.accountId === account.id);
  if (!organizer && !member)
    return 'Join this yatra using its invitation code.';
  return {
    ...data,
    session: {
      tripId,
      role: organizer ? 'admin' : 'member',
      mode: 'sign-in',
      memberId: member?.id,
    },
  };
}

export function openAccountTrip(tripId: string) {
  if (hasBackend)
    return backendTask(async () => {
      const membership = useBackend
        .getState()
        .trips.find(({ trip }) => trip.id === tripId);
      if (!membership) return 'Refresh your yatras to open this trip.';
      await openBackendTrip(membership);
      return leaveLocalTrip();
    });
  return updateWorkspace((data) => {
    const account = accountOf(data);
    if (!account) return 'Sign in to open a yatra.';
    const saved = data.trips[legacyTripId];
    if (tripId === legacyTripId && saved && !saved.trip.ownerId) {
      const yatra = {
        ...saved,
        trip: {
          ...saved.trip,
          ownerId: account.id,
          code: invitationCode(data.trips),
        },
      };
      return openForAccount(
        { ...data, trips: { ...data.trips, [tripId]: yatra } },
        tripId,
        account,
      );
    }
    return openForAccount(data, tripId, account);
  });
}

let pendingTripOpen:
  { key: string; membership: RemoteTrip['membership'] } | undefined;

export function startTrip(details: TripDetails, organizerParticipates = false) {
  if (hasBackend)
    return backendTask(async () => {
      const user = useBackend.getState().user;
      if (!user) return 'Sign in to create a yatra.';
      const key = JSON.stringify([user.id, details, organizerParticipates]);
      const membership =
        pendingTripOpen?.key === key
          ? pendingTripOpen.membership
          : await createBackendTrip(details, organizerParticipates);
      pendingTripOpen = { key, membership };
      const error = await openJoinedTrip(membership);
      if (!error) pendingTripOpen = undefined;
      return error;
    });
  return updateWorkspace((data) => {
    const account = accountOf(data);
    if (!account) return 'Sign in to create a yatra.';
    const tripId = randomUUID();
    const yatra = createTrip(details);
    yatra.trip.ownerId = account.id;
    yatra.trip.code = invitationCode(data.trips);
    return openForAccount(
      { ...data, trips: { ...data.trips, [tripId]: yatra } },
      tripId,
      account,
    );
  });
}

function tripForCode(data: Workspace, code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return undefined;
  return Object.entries(data.trips).find(
    ([, yatra]) => yatra.trip.code === normalized,
  );
}

export function joinTrip(
  code: string,
  method: 'match' | 'claim' | 'new' = 'match',
  claimCode = '',
) {
  if (hasBackend)
    return backendTask(async () => {
      const normalized = code.trim().toUpperCase();
      if (!/^[A-Z0-9]{6,16}$/.test(normalized))
        return 'Enter a valid invitation code.';
      if (method === 'claim' && !claimCode.trim())
        return 'Enter your private linking code.';
      const result = await write<JoinResult>('/trips/join', 'POST', {
        code: normalized,
        confirmNew: method === 'new',
      });
      if (result.outcome === 'CHOICE_REQUIRED') {
        if (method !== 'claim') return needsJoinChoice;
        await api<ApiMember>(`/trips/${result.tripId}/link-member`, {
          method: 'POST',
          body: { linkCode: claimCode.trim() },
        });
      }
      const trips = await refreshTrips();
      const membership = trips.find(({ trip }) => trip.id === result.tripId);
      if (!membership) return 'Refresh My Yatras to open this trip.';
      return openJoinedTrip(membership);
    });
  return updateWorkspace((data) => {
    const account = accountOf(data);
    if (!account) return 'Sign in to join a yatra.';
    const found = tripForCode(data, code);
    if (!found) return 'That invitation code was not found on this device.';
    const [tripId, yatra] = found;

    const existing = openForAccount(data, tripId, account);
    if (typeof existing !== 'string') return existing;
    if (yatra.trip.closed || yatra.settlement) return 'This yatra is locked.';

    const matches = yatra.members.filter(
      (item) => mobileNumber(item.phone) === account.phone,
    );
    if (
      matches.length > 1 ||
      matches.some((item) => item.accountId || item.type === 'CHILD')
    )
      return 'There is a conflicting devotee record. Contact your organizer.';
    let member: Member | undefined = matches[0];
    if (!member && method === 'claim') {
      const normalized = claimCode.trim().toUpperCase();
      member = yatra.members.find(
        (item) =>
          item.type !== 'CHILD' &&
          !item.accountId &&
          !item.phone &&
          item.claim?.code === normalized &&
          item.claim.expiresAt > Date.now(),
      );
      if (!member)
        return 'That linking code is invalid or expired. Contact your organizer.';
    }
    if (!member && method === 'match') return needsJoinChoice;

    const linked: Member = member
      ? {
          ...member,
          accountId: account.id,
          phone: account.phone,
          claim: undefined,
        }
      : {
          id: randomUUID(),
          name: account.name,
          phone: account.phone,
          due: yatra.trip.contribution,
          type: 'ADULT',
          accountId: account.id,
        };
    const next = {
      ...yatra,
      members: member
        ? yatra.members.map((item) => (item.id === member.id ? linked : item))
        : [...yatra.members, linked],
    };
    return openForAccount(
      { ...data, trips: { ...data.trips, [tripId]: next } },
      tripId,
      account,
    );
  });
}

async function openJoinedTrip(membership: RemoteTrip['membership']) {
  useBackend.setState((state) => ({
    trips: [
      membership,
      ...state.trips.filter(({ trip }) => trip.id !== membership.trip.id),
    ],
  }));
  try {
    await openBackendTrip(membership);
  } catch (error) {
    return `This yatra is in My Yatras. Open it again from there. ${apiMessage(error)}`;
  }
  return leaveLocalTrip();
}

export function openSamplePreview() {
  return updateWorkspace(
    (data) => ({
      ...data,
      session: { tripId: sampleTripId, role: 'admin', mode: 'preview' },
    }),
    true,
  );
}

export function openFamilyPreview() {
  return updateWorkspace((data) =>
    data.session?.mode === 'preview' && data.session.role === 'admin'
      ? {
          ...data,
          session: { tripId: familyTripId, role: 'admin', mode: 'preview' },
        }
      : readOnly,
  );
}

export function switchPreviewRole() {
  return updateWorkspace((data) => {
    const session = data.session;
    if (session?.mode !== 'preview')
      return 'Role switching is available in the sample preview.';
    const memberId = session.tripId === familyTripId ? 'f1' : sampleMemberId;
    return {
      ...data,
      session: {
        ...session,
        role: session.role === 'admin' ? 'member' : 'admin',
        memberId,
      },
    };
  });
}

export function resetSampleTrip(tripId: string) {
  return updateWorkspace((data) => {
    const session = data.session;
    if (
      session?.mode !== 'preview' ||
      session.role !== 'admin' ||
      session.tripId !== tripId
    )
      return readOnly;
    const yatra =
      session.tripId === familyTripId ? createFamilyTrip() : sampleYatra();
    return { ...data, trips: { ...data.trips, [session.tripId]: yatra } };
  });
}

export async function signOut() {
  const failure = hasBackend
    ? await backendTask(async () => {
        pendingTripOpen = undefined;
        await logoutBackend();
        return null;
      })
    : null;
  const localFailure = await updateWorkspace(
    (data) => ({ ...data, session: null, accountId: null }),
    true,
  );
  return failure ?? localFailure;
}

function changeTrip(
  tripId: string,
  change: (trip: Yatra) => Yatra | string,
  allowed: (yatra: Yatra) => boolean,
) {
  return updateWorkspace((data) => {
    const session = data.session;
    const yatra = data.trips[tripId];
    if (
      session?.tripId !== tripId ||
      session.role !== 'admin' ||
      !yatra ||
      yatra.trip.closed
    )
      return readOnly;
    if (session.mode === 'sign-in' && yatra.trip.ownerId !== data.accountId)
      return readOnly;
    if (!allowed(yatra)) return 'The ledger is locked for settlement.';
    const next = change(yatra);
    return typeof next === 'string'
      ? next
      : { ...data, trips: { ...data.trips, [tripId]: next } };
  });
}

export function updateTrip(
  tripId: string,
  change: (trip: Yatra) => Yatra | string,
) {
  return changeTrip(tripId, change, (yatra) => !yatra.settlement);
}

export function updateFinalizedTrip(
  tripId: string,
  change: (trip: Yatra) => Yatra | string,
) {
  return changeTrip(tripId, change, (yatra) => !!yatra.settlement);
}

export function remoteTrip(tripId: string) {
  const active = useBackend.getState().active;
  return !useWorkspace.getState().data.session &&
    active?.membership.trip.id === tripId
    ? active
    : null;
}

export function mutateBackendTrip(
  tripId: string,
  task: (active: RemoteTrip) => Promise<unknown>,
) {
  return backendTask(async () => {
    const active = remoteTrip(tripId);
    if (!active || active.membership.membership.role !== 'ADMIN')
      return readOnly;
    const { refreshError } = useBackend.getState();
    if (refreshError) return refreshError;
    try {
      await task(active);
    } catch (error) {
      if (!isStaleTripError(error)) throw error;
      try {
        await openBackendTrip(active.membership);
      } catch {
        throw error;
      }
      return error.code === 'STALE_FINANCE_REVISION'
        ? 'The finances changed. Review the refreshed settlement before finalizing.'
        : 'This record changed on another device. Reopen the form to see the latest version.';
    }
    await reloadAfterWrite(active);
    return null;
  });
}

export function rotateInvitation(tripId: string) {
  if (remoteTrip(tripId))
    return mutateBackendTrip(tripId, () =>
      write(`/trips/${tripId}/invitation/rotate`, 'POST'),
    );
  return updateTrip(tripId, (yatra) => ({
    ...yatra,
    trip: {
      ...yatra.trip,
      code: invitationCode(useWorkspace.getState().data.trips),
    },
  }));
}

export function issueLinkingCode(tripId: string, memberId: string, phone = '') {
  if (remoteTrip(tripId)) {
    const intendedMobileNumber = mobileNumber(phone);
    if (!/^\d{10}$/.test(intendedMobileNumber))
      return Promise.resolve('Enter the devotee’s 10-digit mobile number.');
    return backendTask(async () => {
      const active = remoteTrip(tripId);
      if (!active) return readOnly;
      const { linkCode, expiresAt } = await api<{
        linkCode: string;
        expiresAt: string;
      }>(`/trips/${tripId}/members/${memberId}/link-code`, {
        method: 'POST',
        body: { intendedMobileNumber },
      });
      if (remoteTrip(tripId) === active)
        useBackend.setState({
          active: {
            ...active,
            yatra: {
              ...active.yatra,
              members: active.yatra.members.map((member) =>
                member.id === memberId
                  ? {
                      ...member,
                      claim: {
                        code: linkCode,
                        expiresAt: Date.parse(expiresAt),
                      },
                    }
                  : member,
              ),
            },
          },
        });
      return null;
    });
  }
  return updateTrip(tripId, (yatra) => {
    const member = yatra.members.find((item) => item.id === memberId);
    if (!member || member.type === 'CHILD' || member.accountId || member.phone)
      return 'Only unlinked adults without a mobile number can receive a linking code.';
    let code = randomCode();
    while (yatra.members.some((item) => item.claim?.code === code))
      code = randomCode();
    const claim = { code, expiresAt: Date.now() + 24 * 60 * 60 * 1000 };
    return {
      ...yatra,
      members: yatra.members.map((item) =>
        item.id === memberId ? { ...item, claim } : item,
      ),
    };
  });
}

export function useWorkspaceStatus() {
  return useWorkspace((state) => state.status);
}

export function useSignIn() {
  return useWorkspace((state) => state.signIn);
}

export function useSession() {
  const local = useWorkspace((state) => state.data.session);
  const active = useBackend((state) => state.active);
  return local ?? (active ? backendSession(active) : null);
}

export function useAccount() {
  const local = useWorkspace((state) => accountOf(state.data));
  const user = useBackend((state) => state.user);
  return isDemoMode ? local : apiAccount(user);
}

export function useAccountTrips() {
  const data = useWorkspace((state) => state.data);
  const trips = useBackend((state) => state.trips);
  if (hasBackend)
    return trips.map(({ trip, membership }) => ({
      id: trip.id,
      name: trip.name,
      role: membership.role === 'ADMIN' ? 'Organizer' : 'Member',
    }));
  if (!isDemoMode || !data.accountId) return [];
  return Object.entries(data.trips).flatMap(([id, yatra]) => {
    const unclaimed = id === legacyTripId && !yatra.trip.ownerId;
    const organizer = yatra.trip.ownerId === data.accountId;
    if (
      unclaimed ||
      organizer ||
      yatra.members.some((item) => item.accountId === data.accountId)
    )
      return [
        {
          id,
          name: yatra.trip.name,
          role: organizer
            ? 'Organizer'
            : unclaimed
              ? 'Saved on this device'
              : 'Member',
        },
      ];
    return [];
  });
}

export function useInvitedTrip(code: string) {
  return useWorkspace((state) => tripForCode(state.data, code)?.[1]);
}

function apiAccount(user: ApiUser | null): Account | undefined {
  return user
    ? {
        id: user.id,
        name: user.displayName,
        phone: mobileNumber(user.mobileNumber),
      }
    : undefined;
}

function backendSession({ membership }: RemoteTrip): Session {
  return {
    tripId: membership.trip.id,
    role: membership.membership.role === 'ADMIN' ? 'admin' : 'member',
    mode: 'backend',
    memberId: membership.membership.id,
  };
}

export function useActiveYatra() {
  const data = useWorkspace((state) => state.data);
  const active = useBackend((state) => state.active);
  const user = useBackend((state) => state.user);
  const remote = !data.session && !!active;
  const session = data.session ?? (active ? backendSession(active) : null);
  if (!session) return null;
  const yatra = remote ? active.yatra : data.trips[session.tripId];
  if (!yatra) return null;

  const admin = session.role === 'admin';
  const canSettle = admin && !yatra.trip.closed;
  return {
    yatra,
    tripId: session.tripId,
    remote,
    preview: session.mode === 'preview',
    admin,
    canSettle,
    canEdit: canSettle && !yatra.settlement,
    account: remote
      ? apiAccount(user)
      : session.mode === 'sign-in'
        ? accountOf(data)
        : undefined,
    member: admin
      ? undefined
      : yatra.members.find((item) => item.id === session.memberId),
  };
}

export function useYatra() {
  const active = useActiveYatra();
  if (!active) throw new Error('A yatra must be open to view this screen.');
  return active;
}
