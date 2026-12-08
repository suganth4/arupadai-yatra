import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import {
  api,
  ApiError,
  allPages,
  apiMessage,
  clearSession,
  restoreSession,
  startSession,
  type ApiUser,
  type Tokens,
} from '@/lib/api/client';
import { fetchTrip, type RemoteTrip } from '@/lib/api/trips';
import type { Membership } from '@/lib/api/types';

type BackendState = {
  user: ApiUser | null;
  trips: Membership[];
  active: RemoteTrip | null;
  refreshError: string | null;
};

export const useBackend = create<BackendState>(() => ({
  user: null,
  trips: [],
  active: null,
  refreshError: null,
}));

const selectedKey = 'arupadai-yatra:backend-selection';
let work = Promise.resolve();

export function backendTask(task: () => Promise<string | null>) {
  const result = work.then(task).catch(apiMessage);
  work = result.then(() => undefined);
  return result;
}

function reset() {
  useBackend.setState({
    user: null,
    trips: [],
    active: null,
    refreshError: null,
  });
}

export async function refreshTrips() {
  const user = useBackend.getState().user;
  const trips = await allPages<Membership>('/me/trips');
  if (useBackend.getState().user === user) useBackend.setState({ trips });
  return trips;
}

export async function openBackendTrip(membership: Membership) {
  const user = useBackend.getState().user;
  const active = await fetchTrip(membership);
  if (!user || useBackend.getState().user !== user)
    throw new Error('Sign in to open this yatra.');
  useBackend.setState((state) => ({
    active,
    refreshError: null,
    trips: [
      active.membership,
      ...state.trips.filter(({ trip }) => trip.id !== membership.trip.id),
    ],
  }));
  await AsyncStorage.setItem(
    selectedKey,
    JSON.stringify({
      userId: user.id,
      tripId: membership.trip.id,
    }),
  ).catch(() => {});
}

export async function loadBackend() {
  try {
    const tokens = await restoreSession(reset);
    if (!tokens) return;
    useBackend.setState({ user: tokens.user });
    const user = await api<ApiUser>('/me');
    useBackend.setState({ user });
    const trips = await refreshTrips();
    const raw = await AsyncStorage.getItem(selectedKey);
    const saved: { userId: string; tripId: string } | null = raw
      ? JSON.parse(raw)
      : null;
    const membership =
      saved?.userId === tokens.user.id
        ? trips.find(({ trip }) => trip.id === saved.tripId)
        : undefined;
    if (membership) await openBackendTrip(membership);
  } catch (error) {
    useBackend.setState({ refreshError: apiMessage(error) });
  }
}

export async function acceptSession(tokens: Tokens) {
  await startSession(tokens);
  reset();
  useBackend.setState({ user: tokens.user });
}

export function saveBackendProfile(
  displayName: string,
  locale: ApiUser['locale'],
) {
  return backendTask(async () => {
    const name = displayName.trim();
    if (!name) return 'Enter your full name.';
    const user = await api<ApiUser>('/me', {
      method: 'PATCH',
      body: { displayName: name, locale },
    });
    if (useBackend.getState().user?.id === user.id)
      useBackend.setState({ user });
    return null;
  });
}

export async function logoutBackend() {
  if (useBackend.getState().user) {
    try {
      await api('/auth/logout', { method: 'POST' });
    } finally {
      reset();
      await clearSession();
    }
  } else {
    reset();
    await clearSession();
  }
}

export function refreshBackendTrip() {
  return backendTask(async () => {
    const active = useBackend.getState().active;
    if (!active) return null;
    try {
      await openBackendTrip(active.membership);
      return null;
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 403 || error.status === 404)
      ) {
        const tripId = active.membership.trip.id;
        useBackend.setState((state) =>
          state.active === active
            ? {
                active: null,
                trips: state.trips.filter(({ trip }) => trip.id !== tripId),
                refreshError:
                  'Your access to this yatra changed. Open My Yatras to see your current trips.',
              }
            : state,
        );
      }
      throw error;
    }
  });
}

export async function reloadAfterWrite(active: RemoteTrip) {
  try {
    await openBackendTrip(active.membership);
  } catch (error) {
    if (useBackend.getState().active === active)
      useBackend.setState({
        refreshError: `Saved to the yatra service. Refresh this yatra to see the latest changes. ${apiMessage(error)}`,
      });
  }
}
