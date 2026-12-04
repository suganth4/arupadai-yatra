import { View, type ViewProps } from 'react-native';
interface AppCardProps extends ViewProps {
  variant?: 'default' | 'outlined' | 'highlight';
  spacing?: 'default' | 'rows';
  className?: string;
}
const variants = {
  default: 'bg-surface border border-border',
  outlined: 'bg-transparent border border-primary',
  highlight: 'bg-primary/10 border border-primary/20',
};
export function AppCard({
  variant = 'default',
  spacing = 'default',
  className = '',
  children,
  ...props
}: AppCardProps) {
  const layout = spacing === 'rows' ? 'px-4 py-1' : 'gap-3 p-4';
  return (
    <View
      {...props}
      className={`rounded-card ${layout} ${variants[variant]} ${className}`}
    >
      {children}
    </View>
  );
}
