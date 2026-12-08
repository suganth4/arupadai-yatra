import { setStringAsync } from 'expo-clipboard';
import { createURL } from 'expo-linking';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Share } from 'react-native';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Columns, InlineError } from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { rotateInvitation } from '@/store/yatra';

export function InvitationCard({
  tripId,
  code,
  remote,
  inviteUrl,
}: {
  tripId: string;
  code: string;
  remote: boolean;
  inviteUrl?: string;
}) {
  const link = remote
    ? inviteUrl
    : createURL('/', { queryParams: { join: code } });
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState('');
  const { busy, error, run } = useSubmit();

  async function copy(value: string, message: string) {
    if (!(await setStringAsync(value))) return 'Could not copy the invitation.';
    setNotice(message);
    return null;
  }

  async function share() {
    const title = 'Arupadai Yatra invitation';
    const message = `Join my yatra with code ${code}${link ? `\n${link}` : ''}`;
    if (Platform.OS === 'web') {
      if (!navigator.share) return copy(message, 'Invitation copied');
      try {
        await navigator.share({ title, text: message });
      } catch (failure) {
        if (failure instanceof Error && failure.name === 'AbortError')
          return null;
        return copy(message, 'Invitation copied');
      }
    } else {
      await Share.share({ title, message });
    }
    return null;
  }

  return (
    <AppCard>
      <AppText variant="caption" color="secondary">
        Invite devotees
      </AppText>
      <AppText variant="title" color="primary" selectable>
        {code}
      </AppText>
      <Columns>
        <AppButton
          title="Copy code"
          size="sm"
          variant="outline"
          className="flex-1"
          disabled={busy}
          onPress={() => run(() => copy(code, 'Code copied'))}
        />
        {link ? (
          <AppButton
            title={remote ? 'Copy invitation link' : 'Copy demo link'}
            size="sm"
            variant="outline"
            className="flex-1"
            disabled={busy}
            onPress={() => run(() => copy(link, 'Link copied'))}
          />
        ) : null}
      </Columns>
      {link ? (
        <AppText variant="caption" color="secondary" selectable>
          {link}
        </AppText>
      ) : null}
      <AppButton
        title="Share invitation"
        disabled={busy}
        onPress={() => run(share)}
      />
      <Columns>
        {!remote ? (
          <AppButton
            title="Test invite flow"
            variant="outline"
            size="sm"
            className="flex-1"
            disabled={busy}
            onPress={() =>
              router.push({ pathname: '/login', params: { join: code } })
            }
          />
        ) : null}
        <AppButton
          title="Rotate code"
          variant="outline"
          size="sm"
          className="flex-1"
          disabled={busy}
          onPress={() => setConfirm(true)}
        />
      </Columns>
      {!remote ? (
        <AppText variant="caption" color="secondary">
          Demo invitations work on this device or browser.
        </AppText>
      ) : null}
      <InlineError message={confirm ? null : error} />
      {notice ? (
        <AppText color="primary" accessibilityLiveRegion="polite">
          {notice}
        </AppText>
      ) : null}
      {confirm ? (
        <ConfirmDialog
          visible
          title="Replace this invitation code?"
          message={
            error ||
            'Existing devotees keep their access. Share the new code with anyone who still needs to join.'
          }
          confirmLabel="Rotate code"
          loading={busy}
          onCancel={() => setConfirm(false)}
          onConfirm={() =>
            run(
              () => rotateInvitation(tripId),
              () => {
                setConfirm(false);
                setNotice('New invitation code generated');
              },
            )
          }
        />
      ) : null}
    </AppCard>
  );
}
