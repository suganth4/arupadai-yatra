import { AppIcon } from '../ui/AppIcon';
import { AlertCircle } from 'lucide-react-native';
import { EmptyState } from './EmptyState';
export function ErrorState({ title = 'Something went wrong', message, onRetry }: { title?: string; message?: string; onRetry?: () => void }) {
  return <EmptyState title={title} description={message} icon={<AppIcon icon={AlertCircle} size={28} tone="danger"/>} actionLabel={onRetry ? 'Try again' : undefined} onAction={onRetry}/>;
}
