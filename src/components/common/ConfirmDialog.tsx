import { View } from 'react-native';
import { AppButton } from '../ui/AppButton';
import { AppText } from '../ui/AppText';
import { AppModal } from '../ui/AppModal';
interface Props { visible: boolean; title: string; message: string; onCancel: () => void; onConfirm: () => void; confirmLabel?: string; cancelLabel?: string; destructive?: boolean; loading?: boolean; }
export function ConfirmDialog({ visible, title, message, onCancel, onConfirm, confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive = false, loading = false }: Props) {
  return <AppModal visible={visible} title={title} onClose={onCancel} dismissible={!loading} footer={<View className="gap-2"><AppButton title={confirmLabel} onPress={onConfirm} loading={loading} variant={destructive ? 'danger' : 'primary'}/><AppButton title={cancelLabel} variant="outline" onPress={onCancel} disabled={loading}/></View>}><AppText>{message}</AppText></AppModal>;
}
