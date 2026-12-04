import type { LucideIcon, LucideProps } from 'lucide-react-native';
import palette from '@/theme/palette.json';

type AppIconProps = Omit<LucideProps, 'className'> & {
  icon: LucideIcon;
  tone?: keyof typeof palette;
};

export function AppIcon({
  icon: Icon,
  tone = 'primary',
  color,
  ...props
}: AppIconProps) {
  return <Icon {...props} color={color ?? palette[tone]} />;
}
