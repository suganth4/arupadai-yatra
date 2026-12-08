import { useState } from 'react';
import { AppButton } from '@/components/ui/AppButton';
import { AppInput } from '@/components/ui/AppInput';
import { AppModal } from '@/components/ui/AppModal';
import { TripForm, useSubmit } from './TripForm';

export function ReasonAction({
  label,
  task,
  onSuccess,
}: {
  label: string;
  task: (reason: string) => Promise<string | null>;
  onSuccess: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const { busy, error, run } = useSubmit();

  return (
    <>
      <AppButton title={label} variant="danger" onPress={() => setOpen(true)} />
      {open ? (
        <AppModal
          title={label}
          visible
          dismissible={!busy}
          onClose={() => setOpen(false)}
        >
          <TripForm
            label={`Confirm ${label.toLowerCase()}`}
            busy={busy}
            error={error}
            onPress={() =>
              run(
                () =>
                  reason.trim()
                    ? task(reason.trim())
                    : Promise.resolve('Enter a reason.'),
                onSuccess,
              )
            }
          >
            <AppInput
              label="Reason"
              value={reason}
              onChangeText={setReason}
              maxLength={200}
              multiline
              required
            />
          </TripForm>
        </AppModal>
      ) : null}
    </>
  );
}
